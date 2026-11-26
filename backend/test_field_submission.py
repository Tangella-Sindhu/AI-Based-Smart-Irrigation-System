from app.database import SessionLocal
from app.models import Field, WeatherHistory, StateMaster, DistrictMaster, VillageMaster, User
from app.routes.prediction import predict
from datetime import datetime, timedelta

s = SessionLocal()
# find a user
user = s.query(User).first()
if not user:
    print('No user present, creating test user')
    user = User(name='Autotest', phone_number='9000000000', email='autotest@example.com', password='x')
    s.add(user)
    s.commit()
    s.refresh(user)

state = s.query(StateMaster).first()
if not state:
    raise SystemExit('No states in DB')

# find district for state
district = s.query(DistrictMaster).filter(DistrictMaster.state_id==state.state_id).first()
if not district:
    raise SystemExit('No district for state')

village = s.query(VillageMaster).filter(VillageMaster.district_id==district.district_id).first()
if not village:
    raise SystemExit('No village for district')

# create field with exact category values
f = Field(
    user_id=user.user_id,
    field_name='Category Test Field',
    crop_name='Cotton',
    area=1.2,
    state_id=state.state_id,
    district_id=district.district_id,
    village_id=village.village_id,
    village=village.village_name,
    district=district.district_name,
    state=state.state_name,
    soil_name='Loamy',
    water_source='Groundwater',
    irrigation_method='Drip',
    sowing_date=(datetime.now()-timedelta(days=100)).date(),
    mulching_used='No',
    soil_moisture_level=None,
    last_irrigation_mm=0.0,
    soil_ph=6.5,
    status='Active'
)

s.add(f)
s.commit()
s.refresh(f)
print('Inserted field id', f.field_id)

# Add weather suitable for predict
s.add(WeatherHistory(field_id=f.field_id, temperature=28.0, humidity=60, wind_speed=5.0, rainfall=0.0, weather_condition='Clear'))
s.commit()

res = predict(f.field_id, payload={'soil_moisture_level':'Moist'}, db=s)
print('Prediction:', res)

# verify stored values
stored = s.query(Field).filter(Field.field_id==f.field_id).first()
print('Stored water_source:', stored.water_source)
print('Stored irrigation_method:', stored.irrigation_method)
print('Stored sowing_date:', stored.sowing_date)

s.close()
