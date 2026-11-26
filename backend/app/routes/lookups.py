from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models import Field

router = APIRouter(prefix="/lookups", tags=["Lookups"])


@router.get("/crops", response_model=List[str])
def get_crops(db: Session = Depends(get_db)):
    rows = db.query(Field.crop_name).distinct().order_by(Field.crop_name).all()
    return [r[0] for r in rows if r[0]]


@router.get("/soils", response_model=List[str])
def get_soils(db: Session = Depends(get_db)):
    rows = db.query(Field.soil_name).distinct().order_by(Field.soil_name).all()
    return [r[0] for r in rows if r[0]]


@router.get("/water-sources", response_model=List[str])
def get_water_sources(db: Session = Depends(get_db)):
    rows = db.query(Field.water_source).distinct().order_by(Field.water_source).all()
    # map legacy values to canonical categories
    mapping = {"Borewell": "Groundwater", "Tank": "Reservoir"}
    vals = []
    for r in rows:
        v = r[0]
        if not v:
            continue
        v = mapping.get(v, v)
        if v not in vals:
            vals.append(v)
    return vals


@router.get("/irrigation-methods", response_model=List[str])
def get_irrigation_methods(db: Session = Depends(get_db)):
    rows = db.query(Field.irrigation_method).distinct().order_by(Field.irrigation_method).all()
    mapping = {"Drip Irrigation": "Drip", "Flood Irrigation": "Rainfed"}
    vals = []
    for r in rows:
        v = r[0]
        if not v:
            continue
        v = mapping.get(v, v)
        if v not in vals:
            vals.append(v)
    return vals
