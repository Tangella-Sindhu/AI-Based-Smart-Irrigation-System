from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models import StateMaster, DistrictMaster, VillageMaster
from app.schemas import StateResponse, DistrictResponse, VillageResponse

router = APIRouter(
    tags=["Locations"]
)


@router.get("/states", response_model=List[StateResponse])
def get_states(db: Session = Depends(get_db)):
    return db.query(StateMaster).order_by(StateMaster.state_name).all()


@router.get("/districts", response_model=List[DistrictResponse])
def get_districts(
    state_id: int = Query(..., description="ID of the state"),
    db: Session = Depends(get_db)
):
    return db.query(DistrictMaster).filter(
        DistrictMaster.state_id == state_id
    ).order_by(DistrictMaster.district_name).all()


@router.get("/villages", response_model=List[VillageResponse])
def get_villages(
    district_id: int = Query(..., description="ID of the district"),
    db: Session = Depends(get_db)
):
    return db.query(VillageMaster).filter(
        VillageMaster.district_id == district_id
    ).order_by(VillageMaster.village_name).all()
