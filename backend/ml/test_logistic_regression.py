"""
TEST SCRIPT - Logistic Regression irrigation model
IMPORTANT DIFFERENCE from the RF/GB test scripts: this model expects
SCALED input, so we must load and apply lr_scaler.pkl before predicting.
Forgetting this step will give you silently wrong predictions, not an error.
"""

import pandas as pd
import joblib

clf = joblib.load("logistic_regression_classifier.pkl")
reg = joblib.load("linear_regression_regressor.pkl")
scaler = joblib.load("lr_scaler.pkl")  # <- the extra piece this model needs
label_encoder = joblib.load("label_encoder.pkl")
feature_cols = joblib.load("feature_columns.pkl")

CATEGORICAL_COLS = ["crop_type", "crop_growth_stage", "soil_type", "season",
                     "irrigation_type", "water_source", "mulching_used", "region"]
NUMERIC_COLS = ["soil_ph", "soil_moisture", "temperature_c", "humidity", "rainfall_mm",
                 "wind_speed_kmh", "field_area_hectare", "previous_irrigation_mm"]

TRAINING_RANGES = {
    "soil_ph": (4.8, 8.2), "soil_moisture": (8.0, 65.0), "temperature_c": (15.0, 45.0),
    "humidity": (20.0, 95.0), "rainfall_mm": (0.0, 60.0), "wind_speed_kmh": (2.0, 35.0),
    "field_area_hectare": (0.5, 15.0), "previous_irrigation_mm": (0.0, 100.0),
}


def check_input_ranges(field: dict) -> list:
    warnings = []
    for feature, (low, high) in TRAINING_RANGES.items():
        if feature in field and not (low <= field[feature] <= high):
            warnings.append(f"{feature}={field[feature]} outside training range [{low}, {high}]")
    return warnings


def predict_irrigation(field: dict) -> dict:
    range_warnings = check_input_ranges(field)

    df = pd.DataFrame([field])
    df_encoded = pd.get_dummies(df, columns=CATEGORICAL_COLS, drop_first=False)
    for col in feature_cols:
        if col not in df_encoded.columns:
            df_encoded[col] = 0
    df_encoded = df_encoded[feature_cols]

    # THE EXTRA STEP: scale numeric columns using the SAME scaler fit during training
    df_scaled = df_encoded.copy()
    df_scaled[NUMERIC_COLS] = scaler.transform(df_encoded[NUMERIC_COLS])

    binary_pred = label_encoder.inverse_transform(clf.predict(df_scaled))[0]
    confidence = clf.predict_proba(df_scaled)[0]
    yes_confidence = confidence[list(label_encoder.classes_).index("Yes")]

    result = {"irrigation_needed": binary_pred, "confidence_yes": round(yes_confidence * 100, 1),
              "range_warnings": range_warnings}

    if binary_pred == "Yes":
        mm_pred = reg.predict(df_scaled)[0]
        liters = mm_pred * field["field_area_hectare"] * 10000
        result["water_liters"] = round(liters)
        temp, wind, hum = field["temperature_c"], field["wind_speed_kmh"], field["humidity"]
        if temp >= 35 or wind >= 20:
            result["best_time"] = "Evening (6-8 PM)"
        elif hum >= 80:
            result["best_time"] = "Early Morning (5-8 AM)"
        else:
            result["best_time"] = "Early Morning (6-9 AM)"
    else:
        result["water_liters"] = None
        result["best_time"] = None
    return result


base_field = {
    "crop_type": "Maize", "crop_growth_stage": "Flowering", "soil_type": "Sandy",
    "soil_ph": 6.5, "soil_moisture": 30.0, "temperature_c": 35.0, "humidity": 50.0,
    "rainfall_mm": 10.0, "wind_speed_kmh": 15.0, "season": "Kharif",
    "irrigation_type": "Drip", "water_source": "Groundwater", "field_area_hectare": 2.0,
    "mulching_used": "Yes", "previous_irrigation_mm": 20.0, "region": "South"
}

scenarios = {
    "Base case (dry, hot)": base_field,
    "Wet soil, in-range (should lean No)": {**base_field, "soil_moisture": 60.0},
    "Very dry soil (should lean stronger Yes)": {**base_field, "soil_moisture": 10.0},
    "Heavy rain expected (should lean No)": {**base_field, "rainfall_mm": 50.0},
    "Cool day, low wind (best_time should flip to Morning)": {
        **base_field, "temperature_c": 24.0, "wind_speed_kmh": 8.0
    },
}

print(f"{'Scenario':45s} {'Result':6s} {'Confidence':11s} {'Liters':>12s}  {'Best Time'}")
print("-" * 110)
for name, field in scenarios.items():
    r = predict_irrigation(field)
    liters_str = f"{r['water_liters']:,}" if r['water_liters'] else "-"
    time_str = r['best_time'] if r['best_time'] else "-"
    print(f"{name:45s} {r['irrigation_needed']:6s} {r['confidence_yes']:>9.1f}%  {liters_str:>12s}  {time_str}")
    for w in r["range_warnings"]:
        print(f"    WARNING: {w}")

print("\n\nSoil moisture sweep - LR vs the tree models:")
print(f"{'soil_moisture':>15s} {'Result':8s} {'Yes confidence':>15s}")
for sm in [10, 20, 30, 40, 50, 60, 65]:
    field = {**base_field, "soil_moisture": sm}
    r = predict_irrigation(field)
    print(f"{sm:>15} {r['irrigation_needed']:8s} {r['confidence_yes']:>14.1f}%")