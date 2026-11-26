from app.database import SessionLocal
from app.routes.lookups import get_crops, get_soils, get_water_sources, get_irrigation_methods

s = SessionLocal()
print('crops:', get_crops(db=s))
print('soils:', get_soils(db=s))
print('water_sources:', get_water_sources(db=s))
print('irrigation_methods:', get_irrigation_methods(db=s))
s.close()
