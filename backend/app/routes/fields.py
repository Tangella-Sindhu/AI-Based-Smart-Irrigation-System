from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import Field, StateMaster, DistrictMaster, VillageMaster, WeatherHistory, PredictionHistory, Notification
from app.schemas import FieldCreate, FieldResponse

router = APIRouter(
    prefix="/fields",
    tags=["Fields"]
)


@router.post("/", response_model=FieldResponse)
def create_field(
    field: FieldCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    state = db.query(StateMaster).filter(StateMaster.state_id == field.state_id).first()
    district = db.query(DistrictMaster).filter(
        DistrictMaster.district_id == field.district_id,
        DistrictMaster.state_id == field.state_id
    ).first()
    village = db.query(VillageMaster).filter(
        VillageMaster.village_id == field.village_id,
        VillageMaster.district_id == field.district_id
    ).first()

    if not state or not district or not village:
        raise HTTPException(
            status_code=400,
            detail="Invalid location selection: village must belong to the selected district and state"
        )

    # Build field data with optional ML-related fields included only when provided
    new_field_data = {
        "user_id": current_user["user_id"],
        "field_name": field.field_name.strip(),
        "crop_name": field.crop_name.strip(),
        "area": field.area,
        "state_id": field.state_id,
        "district_id": field.district_id,
        "village_id": field.village_id,
        "state": state.state_name,
        "district": district.district_name,
        "village": village.village_name,
        "soil_name": field.soil_name.strip(),
        "water_source": field.water_source.strip(),
        "irrigation_method": field.irrigation_method.strip(),
        "status": field.status.strip(),
        "sowing_date": field.sowing_date,
    }

    # Only include optional ML inputs if provided by the user; otherwise leave DB defaults/previous values
    if field.soil_moisture_level is not None:
        new_field_data["soil_moisture_level"] = field.soil_moisture_level
    if field.mulching_used is not None:
        new_field_data["mulching_used"] = field.mulching_used
    if field.soil_ph is not None:
        new_field_data["soil_ph"] = field.soil_ph

    new_field = Field(**new_field_data)

    db.add(new_field)
    db.commit()
    db.refresh(new_field)

    return new_field


@router.get("/")
def get_fields(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    result = db.execute(text("""
        SELECT f.field_id, f.user_id, f.field_name, f.crop_name, f.area,
               f.soil_name, f.water_source, f.irrigation_method, f.status,
               f.created_at, f.updated_at,
               f.state_id, f.district_id, f.village_id,
               COALESCE(s.state_name, f.state) AS state,
               COALESCE(d.district_name, f.district) AS district,
               COALESCE(v.village_name, f.village) AS village,
               f.sowing_date, f.soil_moisture_level, f.mulching_used, f.last_irrigation_mm, f.soil_ph
               FROM fields f
        LEFT JOIN state_master s ON f.state_id = s.state_id
        LEFT JOIN district_master d ON f.district_id = d.district_id
        LEFT JOIN village_master v ON f.village_id = v.village_id
        WHERE f.user_id = :user_id
        ORDER BY f.field_id DESC;
    """), {"user_id": current_user["user_id"]})

    return [dict(row._mapping) for row in result]


@router.put("/{field_id}", response_model=FieldResponse)
def update_field(
    field_id: int,
    updated_field: FieldCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    field = db.query(Field).filter(
        Field.field_id == field_id,
        Field.user_id == current_user["user_id"],
    ).first()

    if field is None:
        raise HTTPException(
            status_code=404,
            detail="Field not found"
        )

    state = db.query(StateMaster).filter(StateMaster.state_id == updated_field.state_id).first()
    district = db.query(DistrictMaster).filter(
        DistrictMaster.district_id == updated_field.district_id,
        DistrictMaster.state_id == updated_field.state_id
    ).first()
    village = db.query(VillageMaster).filter(
        VillageMaster.village_id == updated_field.village_id,
        VillageMaster.district_id == updated_field.district_id
    ).first()

    if not state or not district or not village:
        raise HTTPException(
            status_code=400,
            detail="Invalid location selection: village must belong to the selected district and state"
        )

    field.field_name = updated_field.field_name.strip()
    field.crop_name = updated_field.crop_name.strip()
    field.area = updated_field.area
    field.state_id = updated_field.state_id
    field.district_id = updated_field.district_id
    field.village_id = updated_field.village_id
    field.state = state.state_name
    field.district = district.district_name
    field.village = village.village_name
    field.soil_name = updated_field.soil_name.strip()
    field.water_source = updated_field.water_source.strip()
    field.status = updated_field.status.strip()
    field.irrigation_method = updated_field.irrigation_method.strip()
    # Update sowing_date and only overwrite optional ML fields if provided in the update payload
    field.sowing_date = updated_field.sowing_date

    if updated_field.soil_moisture_level is not None:
        field.soil_moisture_level = updated_field.soil_moisture_level

    if updated_field.mulching_used is not None:
        field.mulching_used = updated_field.mulching_used

    # last_irrigation_mm must not be set via the field edit API; irrigation logging flow updates it

    if updated_field.soil_ph is not None:
        field.soil_ph = updated_field.soil_ph

    db.commit()
    db.refresh(field)

    return field


@router.delete("/{field_id}")
def delete_field(
    field_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    field = db.query(Field).filter(
        Field.field_id == field_id,
        Field.user_id == current_user["user_id"],
    ).first()

    if field is None:
        raise HTTPException(
            status_code=404,
            detail="Field not found"
        )

    # Delete dependent records to satisfy FK constraints
    try:
        db.query(PredictionHistory).filter(PredictionHistory.field_id == field_id).delete(synchronize_session=False)
        db.query(WeatherHistory).filter(WeatherHistory.field_id == field_id).delete(synchronize_session=False)
        db.query(Notification).filter(Notification.field_id == field_id).delete(synchronize_session=False)
        db.commit()
    except Exception:
        db.rollback()
        raise HTTPException(status_code=500, detail="Failed to delete dependent records for field")

    try:
        db.delete(field)
        db.commit()
    except Exception:
        db.rollback()
        raise HTTPException(status_code=500, detail="Failed to delete field")

    return {
        "message": "Field deleted successfully"
    }
