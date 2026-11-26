from app.database import SessionLocal
from app.models import Field, WeatherHistory
from app.routes.prediction import predict
from datetime import datetime

s = SessionLocal()
field = s.query(Field).first()
if not field:
    print('No field found in DB to test')
else:
    print('Using field', field.field_id, field.field_name)
    # A) Wet, cool -> expect No irrigation
    s.add(WeatherHistory(field_id=field.field_id, temperature=18.0, humidity=80, wind_speed=5.0, rainfall=0.0, weather_condition='Clear'))
    s.commit()
    print('\nTest A (Wet, cool):')
    resA = predict(field.field_id, payload={'soil_moisture_level':'Wet'}, db=s)
    print(resA)

    # B) Dry, hot -> expect Yes irrigation
    s.add(WeatherHistory(field_id=field.field_id, temperature=38.0, humidity=25, wind_speed=8.0, rainfall=0.0, weather_condition='Hot'))
    s.commit()
    print('\nTest B (Dry, hot):')
    resB = predict(field.field_id, payload={'soil_moisture_level':'Dry'}, db=s)
    print(resB)

    # C) Compare Dry vs Wet predictions differ
    print('\nTest C (Compare Dry vs Wet):')
    resC_dry = predict(field.field_id, payload={'soil_moisture_level':'Dry'}, db=s)
    resC_wet = predict(field.field_id, payload={'soil_moisture_level':'Wet'}, db=s)
    print('Dry:', resC_dry)
    print('Wet:', resC_wet)

s.close()
