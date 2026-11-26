from datetime import date


# Returns one of: "Sowing", "Vegetative", "Flowering", "Harvest"
# based on crop-specific day ranges since sowing.

CROP_RANGES = {
    "Rice": [(0, 20), (20, 65), (65, 100), (100, 99999)],
    "Maize": [(0, 15), (15, 55), (55, 75), (75, 99999)],
    "Cotton": [(0, 30), (30, 70), (70, 150), (150, 99999)],
}

STAGE_NAMES = ["Sowing", "Vegetative", "Flowering", "Harvest"]


def calculate_growth_stage(crop_type: str, sowing_date: date | None, today: date | None = None) -> str:
    """
    Calculate crop growth stage from sowing_date and crop_type.
    If sowing_date is None, return "Sowing".
    """

    if sowing_date is None:
        return "Sowing"

    if today is None:
        today = date.today()

    try:
        days = (today - sowing_date).days
    except Exception:
        return "Sowing"

    if crop_type not in CROP_RANGES:
        # Unknown crop: use generic ranges similar to Rice
        ranges = CROP_RANGES["Rice"]
    else:
        ranges = CROP_RANGES[crop_type]

    for idx, (low, high) in enumerate(ranges):
        if low <= days < high:
            return STAGE_NAMES[idx]

    return "Sowing"