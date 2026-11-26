import asyncio

from app.database import SessionLocal

from app.models import (
    Field,
    Notification,
    WeatherHistory,
    VillageMaster,
    FCMToken,
)

from app.notification_rules import generate_notification_rules

from app.routes.weather import (
    _fetch_weather_by_coords,
    _fetch_weather_response,
)

from app.firebase_admin import send_push_notification

from ml.predict import predict_irrigation
from ml.growth_stage import calculate_growth_stage
from ml.soil_moisture import soil_moisture_value


# ============================================================
# SEASON
# ============================================================

def get_current_season():
    from datetime import datetime

    month = datetime.now().month

    if month in [6, 7, 8, 9, 10]:
        return "Kharif"

    if month in [11, 12, 1, 2]:
        return "Rabi"

    return "Summer"


# ============================================================
# REGION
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
        "kerala",
    ]:
        return "South"

    if state in [
        "punjab",
        "haryana",
        "uttar pradesh",
        "uttarakhand",
        "himachal pradesh",
        "rajasthan",
    ]:
        return "North"

    if state in [
        "west bengal",
        "odisha",
        "bihar",
        "jharkhand",
    ]:
        return "East"

    if state in [
        "maharashtra",
        "gujarat",
        "goa",
        "madhya pradesh",
    ]:
        return "West"

    return "South"


# ============================================================
# FETCH CURRENT WEATHER
# ============================================================

def fetch_current_weather_for_field(db, field):
    """
    Fetch fresh weather for a field and save it
    into WeatherHistory.
    """

    data = None

    # --------------------------------------------------------
    # Prefer village coordinates
    # --------------------------------------------------------

    if field.village_id:

        village = (
            db.query(VillageMaster)
            .filter(
                VillageMaster.village_id == field.village_id
            )
            .first()
        )

        if (
            village
            and village.latitude is not None
            and village.longitude is not None
        ):

            data = _fetch_weather_by_coords(
                "weather",
                village.latitude,
                village.longitude,
            )

    # --------------------------------------------------------
    # Fallback to textual location
    # --------------------------------------------------------

    if (
        data is None
        or data.get("error")
    ):

        data = _fetch_weather_response(
            "weather",
            field,
        )

    # --------------------------------------------------------
    # Weather unavailable
    # --------------------------------------------------------

    if not data or data.get("error"):
        return None

    # --------------------------------------------------------
    # Rainfall
    # --------------------------------------------------------

    rainfall = 0

    if "rain" in data:

        rainfall = data["rain"].get(
            "1h",
            0,
        )

    # --------------------------------------------------------
    # Save weather history
    # --------------------------------------------------------

    weather = WeatherHistory(
        field_id=field.field_id,

        temperature=data["main"]["temp"],

        humidity=data["main"]["humidity"],

        wind_speed=data["wind"]["speed"],

        rainfall=rainfall,

        weather_condition=data["weather"][0]["main"],
    )

    db.add(weather)

    db.flush()

    return weather


# ============================================================
# RUN ML PREDICTION
# ============================================================

def run_prediction(field, weather):
    """
    Run the SAME ML prediction pipeline used
    by the normal prediction endpoint.
    """

    soil_level = (
        getattr(
            field,
            "soil_moisture_level",
            None,
        )
        or "Moist"
    )

    field_data = {

        "crop_type": field.crop_name,

        "crop_growth_stage": calculate_growth_stage(
            field.crop_name,
            field.sowing_date,
        ),

        "soil_type": field.soil_name,

        "soil_ph": (
            field.soil_ph
            if getattr(
                field,
                "soil_ph",
                None,
            ) is not None
            else 6.5
        ),

        "soil_moisture": float(
            soil_moisture_value(
                soil_level
            )
        ),

        "temperature_c": weather.temperature,

        "humidity": weather.humidity,

        "rainfall_mm": weather.rainfall,

        "wind_speed_kmh": weather.wind_speed,

        "season": get_current_season(),

        "irrigation_type": field.irrigation_method,

        "water_source": field.water_source,

        # Database stores acres.
        # ML model expects hectares.
        "field_area_hectare": (
            float(field.area) * 0.404686
        ),

        "mulching_used": (
            getattr(
                field,
                "mulching_used",
                None,
            )
            or "No"
        ),

        "previous_irrigation_mm": float(
            getattr(
                field,
                "last_irrigation_mm",
                0.0,
            )
            or 0.0
        ),

        "region": get_region(
            field.state
        ),
    }

    return predict_irrigation(
        field_data
    )


# ============================================================
# CREATE NOTIFICATIONS
# ============================================================

def create_notifications(
    db,
    field,
    prediction_result,
    weather,
):
    """
    Generate rule-based notifications.

    Only one unread notification with the same
    message is kept in the database.

    When a new notification is created, send
    an FCM push notification to the user's
    registered devices.
    """

    notifications = generate_notification_rules(
        field=field,
        prediction_result=prediction_result,
        weather=weather,
    )

    created_count = 0

    for rule in notifications:

        message = rule["message"]

        # ----------------------------------------------------
        # Check whether SAME notification is already
        # unread for this field.
        # ----------------------------------------------------

        existing_notification = (
            db.query(Notification)
            .filter(
                Notification.user_id
                == field.user_id,

                Notification.field_id
                == field.field_id,

                Notification.message
                == message,

                Notification.is_read
                == False,
            )
            .first()
        )

        # ----------------------------------------------------
        # Already unread -> do not create duplicate
        # ----------------------------------------------------

        if existing_notification:
            continue

        # ----------------------------------------------------
        # New notification
        # ----------------------------------------------------

        note = Notification(
            user_id=field.user_id,

            field_id=field.field_id,

            message=message,

            is_read=False,
        )

        db.add(note)

        # ----------------------------------------------------
        # SEND FCM PUSH NOTIFICATION
        # ----------------------------------------------------

        tokens = (
            db.query(FCMToken)
            .filter(
                FCMToken.user_id
                == field.user_id
            )
            .all()
        )

        for fcm_token in tokens:

            try:

                send_push_notification(
                    token=fcm_token.token,
                    title="SmartIrrigation Alert",
                    body=message,
                )

                print(
                    f"📲 Push notification sent "
                    f"to user {field.user_id}"
                )

            except Exception as push_error:

                print(
                    f"⚠️ Push notification failed: "
                    f"{push_error}"
                )

        created_count += 1

    return created_count


# ============================================================
# NOTIFICATION SCHEDULER
# ============================================================

async def notification_scheduler():
    """
    Automatically check active fields every 5 minutes.
    """

    while True:

        db = SessionLocal()

        try:

            print(
                "🔔 Running notification check..."
            )

            # ------------------------------------------------
            # Get active fields
            # ------------------------------------------------

            fields = (
                db.query(Field)
                .filter(
                    Field.status == "Active"
                )
                .all()
            )

            # ------------------------------------------------
            # Process every field
            # ------------------------------------------------

            for field in fields:

                try:

                    # ========================================
                    # 1. Get fresh weather
                    # ========================================

                    weather = (
                        fetch_current_weather_for_field(
                            db,
                            field,
                        )
                    )

                    if weather is None:

                        print(
                            f"Weather unavailable "
                            f"for field {field.field_id}"
                        )

                        continue

                    # ========================================
                    # 2. Run existing ML model
                    # ========================================

                    prediction_result = run_prediction(
                        field,
                        weather,
                    )

                    # ========================================
                    # 3. Prepare prediction result
                    # ========================================

                    rule_prediction = {

                        "irrigation_needed":
                            prediction_result.get(
                                "irrigation_needed"
                            ),

                        "water_liters":
                            prediction_result.get(
                                "water_liters"
                            ) or 0,

                        "best_time":
                            prediction_result.get(
                                "best_time"
                            ) or "",
                    }

                    # ========================================
                    # 4. Generate notifications
                    # ========================================

                    created = create_notifications(
                        db,
                        field,
                        rule_prediction,
                        weather,
                    )

                    # ========================================
                    # 5. Commit
                    # ========================================

                    db.commit()

                    print(
                        f"Field {field.field_id}: "
                        f"{created} new notification(s)"
                    )

                except Exception as field_error:

                    db.rollback()

                    print(
                        f"Notification error "
                        f"for field {field.field_id}: "
                        f"{field_error}"
                    )

            # ------------------------------------------------
            # Scheduler-level error
            # ------------------------------------------------

        except Exception as error:

            db.rollback()

            print(
                "Notification scheduler error:",
                error,
            )

        finally:

            db.close()

        # ----------------------------------------------------
        # Wait exactly 5 minutes
        # ----------------------------------------------------

        await asyncio.sleep(300)