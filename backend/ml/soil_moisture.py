# Mapping of soil moisture level labels to representative numeric percent values
MOISTURE_MAP = {
    "Dry": 15.0,
    "Moist": 35.0,
    "Wet": 55.0,
}


def soil_moisture_value(level: str | None) -> float:
    """Return numeric soil moisture percent for given level string.
    Default to "Moist" (35.0) when level is None or unrecognized.
    """
    if not level:
        return MOISTURE_MAP["Moist"]

    level = level.strip().title()
    return MOISTURE_MAP.get(level, MOISTURE_MAP["Moist"])