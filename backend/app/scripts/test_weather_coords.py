"""
Select up to 3 fields in different states with village coordinates and fetch current weather + one-call forecast via OpenWeatherMap using coordinates.
Print short summary for verification.
Run from backend folder:
    python -m app.scripts.test_weather_coords
"""
import os
import sys
import requests
from collections import defaultdict

sys.path.insert(0, 'backend')
from app.database import SessionLocal
from app.models import Field, VillageMaster, StateMaster


def load_env(path='.env'):
    data = {}
    try:
        with open(path) as f:
            for line in f:
                if '=' in line and not line.strip().startswith('#'):
                    k,v=line.strip().split('=',1)
                    data[k]=v
    except Exception:
        pass
    return data


def main():
    env = load_env('.env')
    api_key = env.get('OPENWEATHER_API_KEY') or os.getenv('OPENWEATHER_API_KEY')
    if not api_key:
        print('No OPENWEATHER_API_KEY found in ../.env or environment; cannot test weather calls')
        return

    s = SessionLocal()
    try:
        # get fields joined with village where village has coords
        rows = s.query(Field).join(VillageMaster, Field.village_id==VillageMaster.village_id).filter(VillageMaster.latitude!=None).all()
        by_state = defaultdict(list)
        for f in rows:
            # fetch state name from field.state string (already present) or via DB
            state_name = f.state or ''
            by_state[state_name].append(f)

        selected = []
        for state, fields in by_state.items():
            if len(selected) >= 3:
                break
            selected.append(fields[0])

        if not selected:
            print('No suitable fields with village coordinates found')
            return

        for f in selected:
            v = s.query(VillageMaster).filter(VillageMaster.village_id==f.village_id).first()
            if not v or v.latitude is None:
                continue
            lat, lon = v.latitude, v.longitude
            print(f"\nField {f.field_id} - {f.field_name} - {f.village}, {f.district}, {f.state} -> coords: {lat},{lon}")
            # current weather
            url = f"https://api.openweathermap.org/data/2.5/weather?lat={lat}&lon={lon}&appid={api_key}&units=metric"
            try:
                r = requests.get(url, timeout=10)
                if r.status_code==200:
                    data=r.json()
                    print(f"  current: {data.get('name','')} temp={data['main']['temp']}C condition={data['weather'][0]['main']}")
                else:
                    print(f"  current: failed status={r.status_code} body={r.text[:200]}")
            except Exception as e:
                print(f"  current: exception {e}")

            # forecast
            url2 = f"https://api.openweathermap.org/data/2.5/forecast?lat={lat}&lon={lon}&appid={api_key}&units=metric"
            try:
                r2 = requests.get(url2, timeout=10)
                if r2.status_code==200:
                    data2=r2.json()
                    print(f"  forecast entries returned: {len(data2.get('list',[]))}")
                else:
                    print(f"  forecast: failed status={r2.status_code} body={r2.text[:200]}")
            except Exception as e:
                print(f"  forecast: exception {e}")

    finally:
        s.close()


if __name__=='__main__':
    main()
