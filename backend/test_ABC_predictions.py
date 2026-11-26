from datetime import datetime, timedelta
from app.database import SessionLocal
from app.models import User, Field, WeatherHistory
from app.routes.prediction import predict

s = SessionLocal()
# Ensure test user
user = s.query(User).filter(User.email=='test_notify@example.com').first()
if not user:
    user = User(name='Test User', phone_number='9999999999', email='test_notify@example.com', password='pass')
    s.add(user)
    s.commit()
    s.refresh(user)

print('Using user', user.user_id)

# Helper to create field
def create_field(name, crop, sowing_days_ago, soil_level, area=1.0, last_irrigation=0.0):
    sow_date = (datetime.now() - timedelta(days=sowing_days_ago)).date()
    f = Field(
        user_id=user.user_id,
        field_name=name,
        crop_name=crop,
        area=area,
        soil_name='Loamy',
        sowing_date=sow_date,
        soil_moisture_level=soil_level,
        mulching_used='No',
        last_irrigation_mm=last_irrigation,
        soil_ph=6.5,
        water_source='Canal',
        irrigation_method='Flood',
        status='Active'
    )
    s.add(f)
    s.commit()
    s.refresh(f)
    return f

# Create fields
f_wet = create_field('Test Wet Field', 'Rice', 120, 'Wet', area=1.5, last_irrigation=20.0)
# cool weather for wet field
s.add(WeatherHistory(field_id=f_wet.field_id, temperature=18.0, humidity=80, wind_speed=5.0, rainfall=0.0, weather_condition='Clear'))

f_dry = create_field('Test Dry Field', 'Maize', 60, 'Dry', area=1.2, last_irrigation=2.0)
# hot weather for dry field
s.add(WeatherHistory(field_id=f_dry.field_id, temperature=38.0, humidity=30, wind_speed=8.0, rainfall=0.0, weather_condition='Hot'))

s.commit()

# Run A: Wet, cool, harvest-stage crop (Rice 120 days -> Harvest)
print('\n=== Test A: Wet, cool, harvest-stage ===')
resA = predict(f_wet.field_id, payload={'soil_moisture_level':'Wet'}, db=s)
print(resA)

# Run B: Dry, hot, low previous irrigation
print('\n=== Test B: Dry, hot, low previous irrigation ===')
resB = predict(f_dry.field_id, payload={'soil_moisture_level':'Dry'}, db=s)
print(resB)

# Run C: Compare two fields identical except soil moisture
f_c1 = create_field('Compare Dry', 'Cotton', 160, 'Dry', area=2.0, last_irrigation=0.0)
s.add(WeatherHistory(field_id=f_c1.field_id, temperature=30.0, humidity=50, wind_speed=8.0, rainfall=0.0, weather_condition='Clear'))

f_c2 = create_field('Compare Wet', 'Cotton', 160, 'Wet', area=2.0, last_irrigation=0.0)
s.add(WeatherHistory(field_id=f_c2.field_id, temperature=30.0, humidity=50, wind_speed=8.0, rainfall=0.0, weather_condition='Clear'))

s.commit()

print('\n=== Test C: Compare Dry vs Wet identical fields ===')
resC1 = predict(f_c1.field_id, payload={'soil_moisture_level':'Dry'}, db=s)
resC2 = predict(f_c2.field_id, payload={'soil_moisture_level':'Wet'}, db=s)
print('Dry field prediction:')
print(resC1)
print('Wet field prediction:')
print(resC2)

s.close()
