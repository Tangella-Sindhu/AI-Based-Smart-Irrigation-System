def generate_notification_rules(
    field,
    prediction_result,
    weather,
):
    """
    Generate rule-based notifications using:
    - Field information
    - ML irrigation prediction
    - Current weather conditions
    - Soil moisture condition

    Alert types:
    - Irrigation required
    - Rainfall
    - High temperature
    - Strong wind
    - Drought risk
    - Over-watering risk
    """

    notifications = []

    # --------------------------------------------------
    # FIELD INFORMATION
    # --------------------------------------------------

    field_name = field.field_name
    crop_name = field.crop_name

    # --------------------------------------------------
    # ML PREDICTION
    # --------------------------------------------------

    irrigation_needed = (
        prediction_result.get("irrigation_needed") == "Yes"
    )

    water_liters = (
        prediction_result.get("water_required_liters")
        or prediction_result.get("water_liters")
        or 0
    )

    best_time = (
        prediction_result.get("best_time")
        or "the recommended irrigation time"
    )

    # --------------------------------------------------
    # SOIL MOISTURE
    # --------------------------------------------------

    soil_moisture = (
        getattr(field, "soil_moisture_level", None)
        or "Moist"
    )

    soil_moisture = str(soil_moisture).strip().lower()

    # --------------------------------------------------
    # WEATHER VALUES
    # --------------------------------------------------

    temperature = float(
        weather.temperature or 0
    )

    rainfall = float(
        weather.rainfall or 0
    )

    wind_speed = float(
        weather.wind_speed or 0
    )

    # ==================================================
    # RULE 1: IRRIGATION REQUIRED
    # ==================================================

    if irrigation_needed:
        notifications.append(
            {
                "type": "irrigation",
                "message": (
                    f"Irrigation Alert: {field_name} ({crop_name}) "
                    f"requires irrigation. Approximately "
                    f"{water_liters:.0f} liters of water is recommended. "
                    f"Action: Irrigate during {best_time}."
                ),
            }
        )

    # ==================================================
    # RULE 2: RAINFALL DETECTED
    # ==================================================

    if rainfall > 0:
        notifications.append(
            {
                "type": "weather",
                "message": (
                    f"Rain Alert: {field_name} ({crop_name}) has "
                    f"{rainfall:.1f} mm rainfall detected. "
                    f"Action: Consider postponing irrigation to avoid "
                    f"unnecessary water usage."
                ),
            }
        )

    # ==================================================
    # RULE 3: HIGH TEMPERATURE
    # ==================================================

    if temperature >= 35:
        notifications.append(
            {
                "type": "weather",
                "message": (
                    f"Heat Alert: {field_name} ({crop_name}) is "
                    f"experiencing a high temperature of "
                    f"{temperature:.1f}°C. "
                    f"Action: Check soil moisture and follow the "
                    f"AI irrigation recommendation."
                ),
            }
        )

    # ==================================================
    # RULE 4: STRONG WIND
    # ==================================================

    if wind_speed >= 15:
        notifications.append(
            {
                "type": "weather",
                "message": (
                    f"Wind Alert: {field_name} ({crop_name}) has "
                    f"strong wind conditions of {wind_speed:.1f} km/h. "
                    f"Action: Avoid irrigation during strong winds "
                    f"to reduce water loss."
                ),
            }
        )

    # ==================================================
    # RULE 5: DROUGHT RISK
    # ==================================================

    if soil_moisture == "dry":
        notifications.append(
            {
                "type": "drought_risk",
                "message": (
                    f"Drought Risk Alert: {field_name} ({crop_name}) "
                    f"has critically dry soil moisture. "
                    f"Action: Check the field immediately and follow "
                    f"the AI irrigation recommendation."
                ),
            }
        )

    # ==================================================
    # RULE 6: OVER-WATERING RISK
    # ==================================================

    if (
        soil_moisture == "wet"
        and irrigation_needed
    ):
        notifications.append(
            {
                "type": "over_watering",
                "message": (
                    f"Over-Watering Risk Alert: {field_name} "
                    f"({crop_name}) has wet soil, but the AI model "
                    f"has recommended irrigation. "
                    f"Action: Recheck soil conditions before applying "
                    f"additional water."
                ),
            }
        )

    # ==================================================
    # RETURN ALL NOTIFICATIONS
    # ==================================================

    return notifications