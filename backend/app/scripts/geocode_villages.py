"""
One-time script to populate latitude/longitude in village_master.
Uses OpenStreetMap Nominatim and falls back to OpenWeatherMap geocoding when needed.
Respects Nominatim's 1 request/second limit.
Run from the backend folder:
    python -m app.scripts.geocode_villages

Logs failures to geocode_failures.log in the backend folder and prints summary.
"""

import os
import time
import requests
import logging
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models import VillageMaster, DistrictMaster, StateMaster


NOMINATIM_URL = "https://nominatim.openstreetmap.org/search"
OWM_GEOCODE_URL = "https://api.openweathermap.org/geo/1.0/direct"
USER_AGENT = "ai-irrigation-geocoder/1.0 (contact: dev@your-org.com)"

logging.basicConfig(
    filename="geocode_failures.log",
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(message)s"
)


def load_env(path=".env"):
    data = {}
    if not os.path.exists(path):
        return data
    with open(path, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            data[key.strip()] = value.strip()
    return data


def geocode_nominatim(query: str):
    params = {
        "q": query,
        "format": "json",
        "limit": 1,
        "addressdetails": 0,
    }
    headers = {"User-Agent": USER_AGENT}
    try:
        response = requests.get(NOMINATIM_URL, params=params, headers=headers, timeout=15)
        if response.status_code == 200:
            data = response.json()
            if data:
                return float(data[0]["lat"]), float(data[0]["lon"])
        logging.info(f"Nominatim response {response.status_code} for query: {query}")
    except Exception as exc:
        logging.exception(f"Nominatim exception for {query}: {exc}")
    return None, None


def geocode_openweather(query: str, api_key: str):
    if not api_key:
        return None, None
    params = {
        "q": query,
        "limit": 1,
        "appid": api_key,
    }
    try:
        response = requests.get(OWM_GEOCODE_URL, params=params, timeout=15)
        if response.status_code == 200:
            data = response.json()
            if data:
                return float(data[0]["lat"]), float(data[0]["lon"])
        logging.info(f"OpenWeatherMap geocode response {response.status_code} for query: {query}")
    except Exception as exc:
        logging.exception(f"OpenWeatherMap geocode exception for {query}: {exc}")
    return None, None


def build_query_candidates(village_name: str, district_name: str, state_name: str):
    base = []
    if village_name and district_name and state_name:
        base.append(f"{village_name}, {district_name}, {state_name}, India")
    if village_name and district_name:
        base.append(f"{village_name}, {district_name}, India")
    if village_name and state_name:
        base.append(f"{village_name}, {state_name}, India")
    if village_name:
        base.append(f"{village_name}, India")
    if district_name and state_name:
        base.append(f"{district_name}, {state_name}, India")
    return list(dict.fromkeys([q for q in base if q]))


def geocode_query(village_name: str, district_name: str, state_name: str, api_key: str):
    queries = build_query_candidates(village_name, district_name, state_name)
    for query in queries:
        lat, lon = geocode_nominatim(query)
        if lat is not None and lon is not None:
            return lat, lon, "nominatim", query

    for query in queries:
        lat, lon = geocode_openweather(query, api_key)
        if lat is not None and lon is not None:
            return lat, lon, "openweather", query

    return None, None, None, None


def main():
    env = load_env(".env")
    api_key = os.getenv("OPENWEATHER_API_KEY") or env.get("OPENWEATHER_API_KEY")

    session: Session = SessionLocal()
    try:
        villages = session.query(VillageMaster).filter(
            (VillageMaster.latitude == None) | (VillageMaster.longitude == None)
        ).all()
        total = len(villages)
        success = 0
        failed = 0

        print(f"Found {total} villages with missing coordinates to geocode")

        for idx, v in enumerate(villages, start=1):
            district = session.query(DistrictMaster).filter(DistrictMaster.district_id == v.district_id).first()
            state = None
            if district:
                state = session.query(StateMaster).filter(StateMaster.state_id == district.state_id).first()

            district_name = district.district_name if district else ""
            state_name = state.state_name if state else ""
            print(f"[{idx}/{total}] Geocoding: {v.village_name}, {district_name}, {state_name}")

            lat, lon, source, query = geocode_query(v.village_name, district_name, state_name, api_key)
            if lat is not None and lon is not None:
                v.latitude = lat
                v.longitude = lon
                try:
                    session.add(v)
                    session.commit()
                    success += 1
                    print(f"  -> OK ({source}) via '{query}': {lat}, {lon}")
                except Exception as exc:
                    session.rollback()
                    failed += 1
                    logging.exception(f"DB commit failed for {query}: {exc}")
                    print(f"  -> DB commit failed: {exc}")
            else:
                failed += 1
                logging.info(f"Failed to geocode: {v.village_name}, {district_name}, {state_name}")
                print("  -> Failed to geocode")

            time.sleep(1)

        print("\nGeocoding complete")
        print(f"Successful: {success}")
        print(f"Failed: {failed}")
        print("See geocode_failures.log for details on failures.")

    finally:
        session.close()


if __name__ == '__main__':
    main()
