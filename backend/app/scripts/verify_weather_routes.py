"""
Verify weather endpoints use coordinates and fallback gracefully when village coords are missing.
Run from backend folder:
    python -m app.scripts.verify_weather_routes
"""
import sys
import json
from fastapi.testclient import TestClient

sys.path.insert(0, 'backend')
from app.main import app
from app.auth import get_current_user
from app.database import SessionLocal
from app.models import Field, VillageMaster


def get_sample_fields(session, limit=3):
    rows = (
        session.query(Field)
        .join(VillageMaster, Field.village_id == VillageMaster.village_id)
        .filter(VillageMaster.latitude != None, VillageMaster.longitude != None)
        .all()
    )
    seen_state_ids = set()
    selected = []
    for f in rows:
        if f.state_id not in seen_state_ids:
            selected.append(f)
            seen_state_ids.add(f.state_id)
            if len(selected) >= limit:
                break
    return selected


def call_weather(client, field_id):
    current = client.get(f"/weather/current/{field_id}")
    forecast = client.get(f"/weather/forecast/{field_id}")
    return current, forecast


def main():
    session = SessionLocal()
    try:
        fields = get_sample_fields(session, limit=3)
        if not fields:
            print('No sample fields found with coords')
            return

        import json
        for f in fields:
                print(f"\nField {f.field_id} state={f.state} village={f.village} village_id={f.village_id}")
                app.dependency_overrides[get_current_user] = lambda: {"user_id": f.user_id}
                client = TestClient(app)
                current, forecast = call_weather(client, f.field_id)
                print(' current status', current.status_code)
                if current.status_code == 200:
                    print(' current body', json.dumps(current.json(), ensure_ascii=False))
                else:
                    print(' current body', current.text[:500])
                print(' forecast status', forecast.status_code)
                if forecast.status_code == 200:
                    print(' forecast body', json.dumps(forecast.json(), ensure_ascii=False))
                else:
                    print(' forecast body', forecast.text[:500])
                app.dependency_overrides.clear()

        # fallback test: take first sample field and temporarily clear its village coords
        fallback_field = fields[0]
        village = session.query(VillageMaster).filter(VillageMaster.village_id == fallback_field.village_id).first()
        if village and village.latitude is not None and village.longitude is not None:
            saved_lat, saved_lon = village.latitude, village.longitude
            village.latitude = None
            village.longitude = None
            session.add(village)
            session.commit()
            print(f"\nFallback test on field {fallback_field.field_id} with village {village.village_name} coords cleared")
            app.dependency_overrides[get_current_user] = lambda: {"user_id": fallback_field.user_id}
            client = TestClient(app)
            current, forecast = call_weather(client, fallback_field.field_id)
            print(' fallback current status', current.status_code)
            print(' fallback current body', current.json() if current.status_code == 200 else current.text[:500])
            print(' fallback forecast status', forecast.status_code)
            print(' fallback forecast body', forecast.json() if forecast.status_code == 200 else forecast.text[:500])
            app.dependency_overrides.clear()
            village.latitude = saved_lat
            village.longitude = saved_lon
            session.add(village)
            session.commit()
        else:
            print('No suitable village found to test fallback')
    finally:
        session.close()


if __name__ == '__main__':
    main()
