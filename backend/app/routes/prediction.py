from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy import text
from sqlalchemy.orm import Session
from datetime import datetime, timedelta, time

from app.notification_rules import generate_notification_rules
from app.database import get_db
from app.models import (
    Field,
    WeatherHistory,
    PredictionHistory,
    Notification,
    Prediction,
    IrrigationSchedule,
)

from ml.predict import predict_irrigation, get_best_irrigation_time
from ml.growth_stage import calculate_growth_stage
from ml.soil_moisture import soil_moisture_value
from app.auth import get_current_user


router = APIRouter(
    prefix="/prediction",
    tags=["AI Prediction"]
)


# ============================================================
# HELPER: CURRENT SEASON
# ============================================================

def get_current_season():

    month = datetime.now().month

    if month in [6, 7, 8, 9, 10]:
        return "Kharif"

    elif month in [11, 12, 1, 2]:
        return "Rabi"

    else:
        return "Summer"


# ============================================================
# HELPER: REGION FROM STATE
# ============================================================

def get_region(state):

    if not state:
        return "South"

    state = state.strip().lower()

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
# HELPER: CONVERT ML IRRIGATION TIME TO DATABASE TIME
# ============================================================

def convert_irrigation_time(value):
    """
    Converts the ML best_time value into a Python time object.

    Examples:
        Early Morning (5-8 AM) -> 05:00
        Morning (6-9 AM)       -> 06:00
        Afternoon (12-3 PM)    -> 12:00
        Evening (6-8 PM)       -> 18:00
        6:00 AM                -> 06:00
        18:00                  -> 18:00
    """

    if not value:
        return time(6, 0)

    text = str(value).strip().lower()

    # --------------------------------------------------------
    # Known recommendation ranges
    # --------------------------------------------------------

    if "early morning" in text:
        return time(5, 0)

    if "morning" in text:
        return time(6, 0)

    if "afternoon" in text:
        return time(12, 0)

    if "evening" in text:
        return time(18, 0)

    if "night" in text:
        return time(20, 0)

    # --------------------------------------------------------
    # Try to parse direct time values
    # --------------------------------------------------------

    formats = [
        "%I:%M %p",
        "%I %p",
        "%H:%M",
        "%H",
    ]

    for fmt in formats:

        try:
            return datetime.strptime(
                str(value).strip(),
                fmt
            ).time()

        except ValueError:
            continue

    # --------------------------------------------------------
    # Safe fallback
    # --------------------------------------------------------

    return time(6, 0)


# ============================================================
# PREDICTION ENDPOINT
# ============================================================

@router.post("/{field_id}")
def predict(
    field_id: int,
    payload: dict | None = Body(None),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):

    # --------------------------------------------------------
    # OPTIONAL REQUEST BODY
    # --------------------------------------------------------

    if payload is None:
        payload = {}

    # --------------------------------------------------------
    # GET FIELD
    # --------------------------------------------------------

    field = (
        db.query(Field)
        .filter(
            Field.field_id == field_id
        )
        .first()
    )

    if not field:
        raise HTTPException(
            status_code=404,
            detail="Field not found"
        )

    # --------------------------------------------------------
    # OWNERSHIP CHECK
    # --------------------------------------------------------

    if field.user_id != current_user["user_id"]:
        raise HTTPException(
            status_code=403,
            detail="Not allowed to access this field"
        )

    # --------------------------------------------------------
    # GET LATEST WEATHER
    # --------------------------------------------------------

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

    # --------------------------------------------------------
    # WEATHER DATA
    # --------------------------------------------------------

    if weather:

        temperature = weather.temperature
        humidity = weather.humidity
        wind_speed = weather.wind_speed
        rainfall = weather.rainfall

    else:

        raise HTTPException(
            status_code=503,
            detail=(
                "Weather data is not available for this field. "
                "Please load current weather first."
            )
        )

    # --------------------------------------------------------
    # SOIL MOISTURE
    # --------------------------------------------------------

    requested_level = (
        payload.get("soil_moisture_level")
        if isinstance(payload, dict)
        else None
    )

    if requested_level:
        soil_level_used = requested_level

    else:
        soil_level_used = (
            getattr(
                field,
                "soil_moisture_level",
                None
            )
            or "Moist"
        )

    # --------------------------------------------------------
    # SAVE NEW SOIL MOISTURE LEVEL
    # --------------------------------------------------------

    if requested_level:

        try:

            field.soil_moisture_level = requested_level

            db.commit()
            db.refresh(field)

        except Exception:

            db.rollback()

    # --------------------------------------------------------
    # BUILD MODEL INPUT
    # --------------------------------------------------------

    field_data = {

        # Actual field data
        "crop_type":
            field.crop_name,

        # Calculated crop growth stage
        "crop_growth_stage":
            calculate_growth_stage(
                field.crop_name,
                field.sowing_date
            ),

        # Actual field soil
        "soil_type":
            field.soil_name,

        # Soil pH
        "soil_ph":
            (
                field.soil_ph
                if getattr(
                    field,
                    "soil_ph",
                    None
                ) is not None
                else 6.5
            ),

        # Soil moisture
        "soil_moisture":
            float(
                soil_moisture_value(
                    soil_level_used
                )
            ),

        # Weather
        "temperature_c":
            temperature,

        "humidity":
            humidity,

        "rainfall_mm":
            rainfall,

        "wind_speed_kmh":
            wind_speed,

        # Season
        "season":
            get_current_season(),

        # Irrigation
        "irrigation_type":
            field.irrigation_method,

        # Water source
        "water_source":
            field.water_source,

        # Database stores acres
        # ML model expects hectares
        "field_area_hectare":
            float(field.area) * 0.404686,

        # Mulching
        "mulching_used":
            (
                getattr(
                    field,
                    "mulching_used",
                    None
                )
                or "No"
            ),

        # Previous irrigation
        "previous_irrigation_mm":
            (
                float(
                    getattr(
                        field,
                        "last_irrigation_mm",
                        0.0
                    )
                    or 0.0
                )
            ),

        # Region
        "region":
            get_region(field.state)
    }

    soil_moisture_used = soil_level_used

    # ========================================================
    # RUN GRADIENT BOOSTING MODEL
    # ========================================================

    # Models are trained only for these crops.
    trained_crops = {
        "Rice",
        "Maize",
        "Cotton"
    }

    # Do not silently use another crop model.
    if field.crop_name not in trained_crops:
        raise HTTPException(
            status_code=400,
            detail=(
                "AI prediction is currently available only "
                "for Rice, Maize, and Cotton."
            )
        )

    result = predict_irrigation(
        field_data
    )

    # Mark that this prediction used the trained ML model
    result["prediction_method"] = "ml_model"

    # ========================================================
    # SAVE PREDICTION + SCHEDULE + NOTIFICATION
    # ========================================================

    try:

        # ----------------------------------------------------
        # IMPORTANT:
        # LOCK THIS FIELD'S PREDICTION TRANSACTION
        # ----------------------------------------------------
        #
        # Multiple frontend components can request the same
        # prediction at exactly the same time.
        #
        # Without a database lock:
        #
        # Request A -> checks history -> nothing
        # Request B -> checks history -> nothing
        # Request C -> checks history -> nothing
        #
        # All three then insert a history row.
        #
        # PostgreSQL advisory transaction lock makes these
        # requests execute the history check one at a time.
        # ----------------------------------------------------

        db.execute(
            text(
                """
                SELECT pg_advisory_xact_lock(
                    :user_id,
                    :field_id
                )
                """
            ),
            {
                "user_id": int(field.user_id),
                "field_id": int(field.field_id),
            }
        )

        # ----------------------------------------------------
        # 1. SAVE PREDICTION HISTORY
        # ----------------------------------------------------

        new_irrigation_needed = result.get(
            "irrigation_needed"
        )

        new_water_liters = result.get(
            "water_liters"
        )

        new_confidence = result.get(
            "confidence_percent"
        )

        last_history = (
            db.query(PredictionHistory)
            .filter(
                PredictionHistory.field_id == field.field_id,
                PredictionHistory.user_id == field.user_id,
            )
            .order_by(
                PredictionHistory.created_at.desc()
            )
            .first()
        )

        should_save_history = True

        if last_history and last_history.created_at:

            created_at = last_history.created_at

            if created_at.tzinfo is not None:
                current_time = datetime.now(
                    created_at.tzinfo
                )
            else:
                current_time = datetime.now()

            seconds_since_last = (
                current_time - created_at
            ).total_seconds()

            same_irrigation_status = (
                last_history.irrigation_needed
                == new_irrigation_needed
            )

            same_water = (
                float(
                    last_history.water_liters or 0
                )
                == float(
                    new_water_liters or 0
                )
            )

            same_confidence = (
                float(
                    last_history.confidence or 0
                )
                == float(
                    new_confidence or 0
                )
            )

            # Ignore repeated identical predictions
            # within five minutes.
            if (
                seconds_since_last <= 300
                and seconds_since_last >= 0
                and same_irrigation_status
                and same_water
                and same_confidence
            ):
                should_save_history = False

        if should_save_history:

            hist = PredictionHistory(
                field_id=field.field_id,
                user_id=field.user_id,
                irrigation_needed=new_irrigation_needed,
                water_liters=new_water_liters,
                confidence=new_confidence,
            )

            db.add(hist)

            # Flush while the advisory lock is still held.
            db.flush()

        # ----------------------------------------------------
        # 2. SAVE ACTUAL PREDICTION
        # ----------------------------------------------------

        prediction_record = Prediction(
            field_id=field.field_id,

            weather_id=weather.weather_history_id,

            irrigation_needed=(
                result.get(
                    "irrigation_needed"
                ) == "Yes"
            ),

            water_quantity=(
                result.get(
                    "water_liters"
                ) or 0
            ),

            irrigation_time=(
                result.get(
                    "best_time"
                ) or ""
            ),

            recommendation=(
                result.get(
                    "reason"
                ) or ""
            ),

            model_name="Gradient Boosting",

            prediction_date=datetime.now(),

            status="Active"
        )

        db.add(
            prediction_record
        )

        db.flush()

        # ----------------------------------------------------
        # 3. CREATE IRRIGATION SCHEDULE
        # ----------------------------------------------------

        if result.get(
            "irrigation_needed"
        ) == "Yes":

            liters = (
                result.get(
                    "water_liters"
                ) or 0
            )

            best_time_text = (
                result.get(
                    "best_time"
                ) or ""
            )

            # Convert ML time/range to actual DB time
            irrigation_time = (
                convert_irrigation_time(
                    best_time_text
                )
            )

            # Schedule for tomorrow
            irrigation_date = (
                datetime.now().date()
                + timedelta(days=1)
            )

            # ------------------------------------------------
            # PREVENT DUPLICATE SCHEDULES
            # ------------------------------------------------

            existing_schedule = (
                db.query(
                    IrrigationSchedule
                )
                .filter(
                    IrrigationSchedule.field_id
                    == field.field_id,

                    IrrigationSchedule.irrigation_date
                    == irrigation_date,

                    IrrigationSchedule.irrigation_time
                    == irrigation_time,

                    IrrigationSchedule.status
                    == "Scheduled"
                )
                .first()
            )

            if not existing_schedule:

                schedule = IrrigationSchedule(

                    prediction_id=(
                        prediction_record.prediction_id
                    ),

                    field_id=(
                        field.field_id
                    ),

                    irrigation_date=(
                        irrigation_date
                    ),

                    irrigation_time=(
                        irrigation_time
                    ),

                    water_quantity=(
                        liters
                    ),

                    status="Scheduled"
                )

                db.add(
                    schedule
                )

                db.flush()

        # ----------------------------------------------------
        # 4. CREATE RULE-BASED NOTIFICATIONS
        # ----------------------------------------------------

        prediction_result = {
            "irrigation_needed":
                result.get(
                    "irrigation_needed"
                ),

            "water_liters":
                result.get(
                    "water_liters"
                ) or 0,

            "best_time":
                result.get(
                    "best_time"
                ) or "",
        }

        rule_notifications = generate_notification_rules(
            field=field,
            prediction_result=prediction_result,
            weather=weather,
        )

        # Create each rule-based alert separately
        for rule in rule_notifications:

            message = rule["message"]

            # ----------------------------------------------
            # PREVENT DUPLICATE UNREAD NOTIFICATIONS
            # ----------------------------------------------

            existing_notification = (
                db.query(
                    Notification
                )
                .filter(
                    Notification.user_id
                    == field.user_id,

                    Notification.field_id
                    == field.field_id,

                    Notification.message
                    == message,

                    Notification.is_read
                    == False
                )
                .first()
            )

            # ----------------------------------------------
            # CREATE ONLY IF NOT ALREADY PRESENT
            # ----------------------------------------------

            if not existing_notification:

                note = Notification(

                    user_id=(
                        field.user_id
                    ),

                    field_id=(
                        field.field_id
                    ),

                    message=message,

                    is_read=False
                )

                db.add(note)

        # ----------------------------------------------------
        # COMMIT EVERYTHING
        # ----------------------------------------------------

        db.commit()

    except Exception as e:

        print(
            "Prediction database save error:",
            str(e)
        )

        db.rollback()


    # ========================================================
    # RETURN PREDICTION TO FRONTEND
    # ========================================================

    response = {

        # ----------------------------------------------------
        # FIELD IDENTIFICATION
        # ----------------------------------------------------

        "field_id":
            field.field_id,

        "field_name":
            field.field_name,

        # ----------------------------------------------------
        # FIELD INFORMATION
        # ----------------------------------------------------

        "crop":
            field.crop_name,

        "soil":
            field.soil_name,

        # ----------------------------------------------------
        # AREA
        # ----------------------------------------------------

        "field_area_hectare":
            round(
                float(field.area)
                * 0.404686,
                4
            ),

        # ----------------------------------------------------
        # ML PREDICTION
        # ----------------------------------------------------

        "irrigation_needed":
            result[
                "irrigation_needed"
            ],

        "confidence":
            result[
                "confidence_percent"
            ],

        # ----------------------------------------------------
        # WATER REQUIREMENT
        # ----------------------------------------------------

        "water_required_mm":
            result[
                "water_required_mm"
            ],

        "water_required_liters":
            result[
                "water_liters"
            ],

        # ----------------------------------------------------
        # RECOMMENDATION
        # ----------------------------------------------------

        "best_time":
            result[
                "best_time"
            ],

        "recommendation":
            result[
                "reason"
            ],

        # ----------------------------------------------------
        # ML INPUTS
        # ----------------------------------------------------

        "ml_inputs":
            field_data,

        # ----------------------------------------------------
        # SOIL MOISTURE USED
        # ----------------------------------------------------

        "soil_moisture_used":
            soil_moisture_used,

        # ----------------------------------------------------
        # PREDICTION METHOD
        # ----------------------------------------------------

        "prediction_method":
            "ml_model"
    }


    return response


# ============================================================
# LOG IRRIGATION
# ============================================================

@router.post("/{field_id}/log-irrigation")
def log_irrigation(
    field_id: int,
    payload: dict = Body(...),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user)
):

    """
    Log an irrigation event.

    amount_mm is stored internally as the field's
    latest irrigation amount.

    This is NOT part of the farmer's Add/Edit Field form.
    """

    amount = payload.get(
        "amount_mm"
    )

    if amount is None:

        raise HTTPException(
            status_code=400,
            detail="amount_mm is required"
        )

    # --------------------------------------------------------
    # GET FIELD
    # --------------------------------------------------------

    field = (
        db.query(Field)
        .filter(
            Field.field_id == field_id
        )
        .first()
    )

    if not field:

        raise HTTPException(
            status_code=404,
            detail="Field not found"
        )

    # --------------------------------------------------------
    # OWNERSHIP CHECK
    # --------------------------------------------------------

    if field.user_id != current_user["user_id"]:

        raise HTTPException(
            status_code=403,
            detail="Not allowed to modify this field"
        )

    # --------------------------------------------------------
    # STORE LAST IRRIGATION AMOUNT
    # --------------------------------------------------------

    try:

        field.last_irrigation_mm = float(
            amount
        )

    except Exception:

        raise HTTPException(
            status_code=400,
            detail="amount_mm must be numeric"
        )

    db.commit()

    db.refresh(
        field
    )

    return {

        "field_id":
            field.field_id,

        "last_irrigation_mm":
            field.last_irrigation_mm
    }