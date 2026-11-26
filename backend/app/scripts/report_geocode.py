"""
Report village geocode counts and sample villages/fields.
Run from backend folder:
    python -m app.scripts.report_geocode
"""
import sys
from app.database import SessionLocal
from app.models import VillageMaster, Field


def main():
    s = SessionLocal()
    try:
        total = s.query(VillageMaster).count()
        geocoded = s.query(VillageMaster).filter(VillageMaster.latitude != None, VillageMaster.longitude != None).count()
        notgeo = total - geocoded
        print(f"total_villages={total}")
        print(f"geocoded={geocoded}")
        print(f"failed={notgeo}")
        print('\nSample geocoded villages:')
        for v in s.query(VillageMaster).filter(VillageMaster.latitude != None).limit(5):
            print(f"{v.village_id}\t{v.village_name}\t{v.latitude}\t{v.longitude}")
        print('\nSample fields:')
        for f in s.query(Field).limit(5):
            print(f"field_id={f.field_id}\tvillage_id={f.village_id}\tvillage={f.village}\tdistrict={f.district}\tstate={f.state}")
    finally:
        s.close()


if __name__ == '__main__':
    main()
