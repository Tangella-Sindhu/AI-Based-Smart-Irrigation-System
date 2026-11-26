from app.database import SessionLocal
from app.models import Field, StateMaster

s = SessionLocal()
print('Distinct crops:')
print([r[0] for r in s.query(Field.crop_name).distinct().order_by(Field.crop_name).all()])
print('Distinct soils:')
print([r[0] for r in s.query(Field.soil_name).distinct().order_by(Field.soil_name).all()])
print('Distinct water_sources:')
print([r[0] for r in s.query(Field.water_source).distinct().order_by(Field.water_source).all()])
print('Distinct irrigation_methods:')
print([r[0] for r in s.query(Field.irrigation_method).distinct().order_by(Field.irrigation_method).all()])
print('States:')
print([r[0] for r in s.query(StateMaster.state_name).order_by(StateMaster.state_name).all()])
s.close()
