from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from dotenv import load_dotenv
import os
import requests

from app.auth import get_current_user
from app.database import get_db
from app.models import Field, WeatherHistory, VillageMaster

load_dotenv()

router = APIRouter(
    prefix="/weather",
    tags=["Weather"]
)

API_KEY = os.getenv("OPENWEATHER_API_KEY")


def _build_weather_locations(field: Field):
    # Keep textual fallback for cases where coordinates are not available
    values = [
        str(field.village).strip(),
        str(field.district).strip(),
        str(field.state).strip(),
    ]
    locations = []

    if values[0] and values[1] and values[2]:
        locations.append(f"{values[0]},{values[1]},{values[2]},IN")
    if values[1] and values[2]:
        locations.append(f"{values[1]},{values[2]},IN")
    if values[2]:
        locations.append(f"{values[2]},IN")
    if values[0]:
        locations.append(f"{values[0]},IN")

    return list(dict.fromkeys(locations))


def _fetch_weather_response(endpoint: str, field: Field):
    # Existing behavior: use textual place names
    last_response = None

    for location in _build_weather_locations(field):
        url = (
            f"https://api.openweathermap.org/data/2.5/{endpoint}"
            f"?q={location}&appid={API_KEY}&units=metric"
        )
        response = requests.get(url, timeout=20)
        last_response = response

        if response.status_code == 200:
            return response.json()

    if last_response is not None:
        return {
            "error": f"Unable to fetch {endpoint}",
            "details": last_response.json()
        }

    return {"error": f"Unable to fetch {endpoint}", "details": {"message": "No valid weather location found"}}


def _fetch_weather_by_coords(endpoint: str, lat: float, lon: float):
    """Fetch OpenWeatherMap data using coordinates."""
    url = (
        f"https://api.openweathermap.org/data/2.5/{endpoint}"
        f"?lat={lat}&lon={lon}&appid={API_KEY}&units=metric"
    )
    response = requests.get(url, timeout=20)
    if response.status_code == 200:
        return response.json()
    try:
        details = response.json()
    except Exception:
        details = {"status_code": response.status_code}
    return {"error": f"Unable to fetch {endpoint}", "details": details}


@router.get("/current/{field_id}")
def get_current_weather(
    field_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    field = (
        db.query(Field)
        .filter(Field.field_id == field_id, Field.user_id == current_user["user_id"])
        .first()
    )

    if not field:
        raise HTTPException(
            status_code=404,
            detail="Field not found"
        )

    # Prefer coordinates from village_master if available
    data = None
    if field.village_id:
        village = db.query(VillageMaster).filter(VillageMaster.village_id == field.village_id).first()
        if village and village.latitude is not None and village.longitude is not None:
            data = _fetch_weather_by_coords("weather", village.latitude, village.longitude)

    # Fallback to textual query if coords not available or fetch failed
    if data is None or (isinstance(data, dict) and data.get("error") and data.get("details")):
        data = _fetch_weather_response("weather", field)

    if "error" in data and data.get("details"):
        return data

    rainfall = 0
    if "rain" in data:
        rainfall = data["rain"].get("1h", 0)

    weather = WeatherHistory(
        field_id=field.field_id,
        temperature=data["main"]["temp"],
        humidity=data["main"]["humidity"],
        wind_speed=data["wind"]["speed"],
        rainfall=rainfall,
        weather_condition=data["weather"][0]["main"]
    )

    db.add(weather)
    db.commit()

    return {
        "city": data.get("name", ""),
        "temperature": data["main"]["temp"],
        "humidity": data["main"]["humidity"],
        "wind_speed": data["wind"]["speed"],
        "rainfall": rainfall,
        "condition": data["weather"][0]["main"]
    }


@router.get("/forecast/{field_id}")
def get_forecast(
    field_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    field = (
        db.query(Field)
        .filter(Field.field_id == field_id, Field.user_id == current_user["user_id"])
        .first()
    )

    if not field:
        raise HTTPException(
            status_code=404,
            detail="Field not found"
        )

    data = None
    if field.village_id:
        village = db.query(VillageMaster).filter(VillageMaster.village_id == field.village_id).first()
        if village and village.latitude is not None and village.longitude is not None:
            data = _fetch_weather_by_coords("forecast", village.latitude, village.longitude)

    if data is None or (isinstance(data, dict) and data.get("error") and data.get("details")):
        data = _fetch_weather_response("forecast", field)

    if "error" in data and data.get("details"):
        return data

    forecast = []

    for item in data["list"][::8][:5]:
        forecast.append({
            "date": item["dt_txt"].split(" ")[0],
            "temperature": item["main"]["temp"],
            "condition": item["weather"][0]["main"],
            "humidity": item["main"]["humidity"]
        })

    return forecast
