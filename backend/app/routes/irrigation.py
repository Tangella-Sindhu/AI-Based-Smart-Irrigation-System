from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Field, WeatherHistory, PredictionHistory
from app.auth import get_current_user
from ml.predict import predict_irrigation
from ml.growth_stage import calculate_growth_stage
from ml.soil_moisture import soil_moisture_value

router = APIRouter(
    prefix="/irrigation",
    tags=["Irrigation"]
)


# ============================================================
# HELPERS
# ============================================================

def get_current_season():
    from datetime import datetime

    month = datetime.now().month

    if month in [6, 7, 8, 9, 10]:
        return "Kharif"

    if month in [11, 12, 1, 2]:
        return "Rabi"

    return "Summer"


def get_region(state):
    if not state:
        return "South"

    state = state.lower()

    if state in [
        "telangana",
        "andhra pradesh",
        "karnataka",
        "tamil nadu",
        "kerala"
    ]:
        return "South"

    if state in [
        "punjab",
        "haryana",
        "uttar pradesh",
        "uttarakhand",
        "himachal pradesh",
        "rajasthan"
    ]:
        return "North"

    if state in [
        "west bengal",
        "odisha",
        "bihar",
        "jharkhand"
    ]:
        return "East"

    if state in [
        "maharashtra",
        "gujarat",
        "goa",
        "madhya pradesh"
    ]:
        return "West"

    return "South"


# ============================================================
# GET FIELD + WEATHER
# ============================================================

def get_field_and_weather(field_id, db, current_user):

    field = (
        db.query(Field)
        .filter(
            Field.field_id == field_id,
            Field.user_id == current_user["user_id"]
        )
        .first()
    )

    if not field:
        raise HTTPException(
            status_code=404,
            detail="Field not found"
        )

    weather = (
        db.query(WeatherHistory)
        .filter(
            WeatherHistory.field_id == field_id
        )
        .order_by(
            WeatherHistory.recorded_at.desc()
        )
        .first()
    )

    if not weather:
        raise HTTPException(
            status_code=503,
            detail="Weather data is not available for this field. Please load current weather first."
        )

    return field, weather


# ============================================================
# BUILD ML INPUT
# ============================================================

def build_prediction(field, weather):

    soil_level = (
        getattr(field, "soil_moisture_level", None)
        or "Moist"
    )

    field_data = {

        "crop_type":
            field.crop_name,

        "crop_growth_stage":
            calculate_growth_stage(
                field.crop_name,
                field.sowing_date
            ),

        "soil_type":
            field.soil_name,

        "soil_ph":
            field.soil_ph
            if getattr(field, "soil_ph", None) is not None
            else 6.5,

        "soil_moisture":
            float(
                soil_moisture_value(
                    soil_level
                )
            ),

        "temperature_c":
            weather.temperature,

        "humidity":
            weather.humidity,

        "rainfall_mm":
            weather.rainfall,

        "wind_speed_kmh":
            weather.wind_speed,

        "season":
            get_current_season(),

        "irrigation_type":
            field.irrigation_method,

        "water_source":
            field.water_source,

        "field_area_hectare":
            float(field.area) * 0.404686,

        "mulching_used":
            getattr(
                field,
                "mulching_used",
                None
            ) or "No",

        "previous_irrigation_mm":
            float(
                getattr(
                    field,
                    "last_irrigation_mm",
                    0.0
                ) or 0.0
            ),

        "region":
            get_region(field.state)
    }

    return field_data, soil_level


# ============================================================
# IRRIGATION RECOMMENDATION
# ============================================================

@router.get("/recommendation/{field_id}")
def recommendation(
    field_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):

    field, weather = get_field_and_weather(
        field_id,
        db,
        current_user
    )

    field_data, soil_level = build_prediction(
        field,
        weather
    )

    result = predict_irrigation(
        field_data
    )

    irrigation_needed = result["irrigation_needed"]

    if irrigation_needed == "Yes":

        water = result["water_liters"]
        best_time = result["best_time"]
        status = "Pending"

    else:

        water = 0
        best_time = "Not required"
        status = "Not Required"


    # Save prediction history
    try:

        history = PredictionHistory(
            field_id=field.field_id,
            user_id=field.user_id,
            irrigation_needed=irrigation_needed,
            water_liters=result["water_liters"],
            confidence=result["confidence_percent"]
        )

        db.add(history)
        db.commit()

    except Exception:

        db.rollback()


    return {

        "field_id":
            field.field_id,

        "field_name":
            field.field_name,

        "crop":
            field.crop_name,

        "soil":
            field.soil_name,

        "water":
            f"{water} Litres",

        "time":
            best_time,

        "weather":
            getattr(
                weather,
                "condition",
                "Current conditions"
            ),

        "recommendation":
            result["reason"]
            if irrigation_needed == "Yes"
            else "Current conditions do not require irrigation.",

        "confidence":
            f"{result['confidence_percent']}%",

        "today_water":
            f"{water} Litres",

        "next_time":
            best_time,

        "status":
            status,

        "irrigation_needed":
            irrigation_needed,

        "water_required_mm":
            result["water_required_mm"],

        "water_required_liters":
            result["water_liters"],

        "soil_moisture_used":
            soil_level,

        "ml_inputs":
            field_data
    }


# ============================================================
# IRRIGATION SCHEDULE
# ============================================================

@router.get("/schedule/{field_id}")
def irrigation_schedule(
    field_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):

    field, weather = get_field_and_weather(
        field_id,
        db,
        current_user
    )

    field_data, _ = build_prediction(
        field,
        weather
    )

    result = predict_irrigation(
        field_data
    )

    if result["irrigation_needed"] == "Yes":

        time = result["best_time"]
        status = "Pending"

    else:

        time = "Not required"
        status = "Not Required"


    return [
        {
            "field":
                field.field_name,

            "crop":
                field.crop_name,

            "time":
                time,

            "status":
                status
        }
    ]


# ============================================================
# IRRIGATION HISTORY
# ============================================================

@router.get("/history/{field_id}")
def irrigation_history(
    field_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):

    field = (
        db.query(Field)
        .filter(
            Field.field_id == field_id,
            Field.user_id == current_user["user_id"]
        )
        .first()
    )

    if not field:
        raise HTTPException(
            status_code=404,
            detail="Field not found"
        )

    history = (
        db.query(PredictionHistory)
        .filter(
            PredictionHistory.field_id == field_id,
            PredictionHistory.user_id == current_user["user_id"]
        )
        .order_by(
            PredictionHistory.created_at.desc()
        )
        .all()
    )

    return [
        {
            "prediction_history_id": item.prediction_history_id,
            "field_id": item.field_id,
            "field_name": field.field_name,
            "crop": field.crop_name,
            "irrigation_needed": item.irrigation_needed,
            "water_liters": item.water_liters,
            "confidence": item.confidence,
            "created_at": item.created_at,
        }
        for item in history
    ]