"""
ML PREDICTION MODULE
====================

Uses the trained Gradient Boosting models to predict:

1. Whether irrigation is needed
2. Confidence of the prediction
3. Water required in mm
4. Water required in liters
5. Best irrigation time
6. Irrigation recommendation

This file is adapted to the actual database structure of this project.
"""

import joblib
import pandas as pd

from pathlib import Path


# ============================================================
# MODEL PATHS
# ============================================================

MODEL_DIR = Path(__file__).resolve().parent


# ============================================================
# LOAD TRAINED GRADIENT BOOSTING MODELS
# ============================================================

_classifier = joblib.load(
    MODEL_DIR / "gradient_boosting_classifier.pkl"
)

_regressor = joblib.load(
    MODEL_DIR / "gradient_boosting_regressor.pkl"
)

_label_encoder = joblib.load(
    MODEL_DIR / "label_encoder.pkl"
)

_feature_cols = joblib.load(
    MODEL_DIR / "feature_columns.pkl"
)


# ============================================================
# MODEL FEATURES
# ============================================================

CATEGORICAL_COLS = [
    "crop_type",
    "crop_growth_stage",
    "soil_type",
    "season",
    "irrigation_type",
    "water_source",
    "mulching_used",
    "region"
]


# ============================================================
# TRAINING RANGES
# ============================================================

TRAINING_RANGES = {

    "soil_ph": (4.8, 8.2),

    "soil_moisture": (8.0, 65.0),

    "temperature_c": (12.0, 42.0),

    "humidity": (25.0, 95.0),

    "rainfall_mm": (0.4, 2500.0),

    "wind_speed_kmh": (0.5, 20.0),

    "field_area_hectare": (0.3, 15.0),

    "previous_irrigation_mm": (0.0, 120.0),
}


# ============================================================
# CHECK INPUT RANGES
# ============================================================

def check_input_ranges(field: dict) -> list:

    warnings = []

    for feature, (low, high) in TRAINING_RANGES.items():

        if feature in field:

            value = field[feature]

            if not (low <= value <= high):

                warnings.append(
                    f"{feature}={value} outside training range "
                    f"[{low}, {high}]"
                )

    return warnings


# ============================================================
# BEST IRRIGATION TIME
# ============================================================

def get_best_irrigation_time(
    temperature_c,
    wind_speed_kmh,
    humidity
):

    # High heat or high wind
    if temperature_c >= 35 or wind_speed_kmh >= 15:

        return (
            "Evening (6-8 PM)",
            "High heat/wind today - evening reduces evaporation loss"
        )

    # High humidity
    elif humidity >= 80:

        return (
            "Early Morning (5-8 AM)",
            "High humidity - morning lets leaves dry, lowering disease risk"
        )

    # Normal conditions
    else:

        return (
            "Early Morning (6-9 AM)",
            "Standard best practice - lowest evaporation loss"
        )


# ============================================================
# PREPARE DATA FOR MODEL
# ============================================================

def prepare_model_input(field_data: dict):

    df = pd.DataFrame([field_data])

    # One-hot encode categorical features
    df_encoded = pd.get_dummies(
        df,
        columns=CATEGORICAL_COLS,
        drop_first=False
    )

    # Add missing columns
    for col in _feature_cols:

        if col not in df_encoded.columns:

            df_encoded[col] = 0

    # Keep exact training column order
    df_encoded = df_encoded[_feature_cols]

    return df_encoded


# ============================================================
# MAIN IRRIGATION PREDICTION
# ============================================================

def predict_irrigation(field_data: dict) -> dict:

    # --------------------------------------------------------
    # Check input ranges
    # --------------------------------------------------------

    range_warnings = check_input_ranges(
        field_data
    )


    # --------------------------------------------------------
    # Prepare model input
    # --------------------------------------------------------

    model_input = prepare_model_input(
        field_data
    )


    # --------------------------------------------------------
    # CLASSIFICATION
    # --------------------------------------------------------

    prediction = _classifier.predict(
        model_input
    )[0]

    irrigation_needed = _label_encoder.inverse_transform(
        [prediction]
    )[0]


    # --------------------------------------------------------
    # CONFIDENCE
    # --------------------------------------------------------

    probabilities = _classifier.predict_proba(
        model_input
    )[0]

    yes_index = list(
        _label_encoder.classes_
    ).index("Yes")

    yes_confidence = float(
        probabilities[yes_index]
    )


    # --------------------------------------------------------
    # RESULT
    # --------------------------------------------------------

    result = {

        "irrigation_needed":
            irrigation_needed,

        "confidence_percent":
            round(yes_confidence * 100, 1),

        "water_required_mm":
            None,

        "water_liters":
            None,

        "best_time":
            None,

        "reason":
            None,

        "range_warnings":
            range_warnings
    }


    # --------------------------------------------------------
    # IF IRRIGATION IS NOT NEEDED
    # --------------------------------------------------------

    if irrigation_needed == "No":

        return result


    # --------------------------------------------------------
    # REGRESSION
    # Predict water requirement in mm
    # --------------------------------------------------------

    mm_pred = float(
        _regressor.predict(
            model_input
        )[0]
    )

    # Prevent negative water predictions
    mm_pred = max(
        0,
        mm_pred
    )


    # --------------------------------------------------------
    # CONVERT MM TO LITERS
    #
    # 1 mm water over 1 hectare
    # = 10,000 liters
    # --------------------------------------------------------

    liters = (
        mm_pred
        * field_data["field_area_hectare"]
        * 10000
    )


    # --------------------------------------------------------
    # BEST IRRIGATION TIME
    # --------------------------------------------------------

    best_time, reason = get_best_irrigation_time(

        field_data["temperature_c"],

        field_data["wind_speed_kmh"],

        field_data["humidity"]
    )


    # --------------------------------------------------------
    # FINAL RESULT
    # --------------------------------------------------------

    result["water_required_mm"] = round(
        mm_pred,
        2
    )

    result["water_liters"] = round(
        liters
    )

    result["best_time"] = best_time

    result["reason"] = reason


    return result