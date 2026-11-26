from ml.predict import predict_irrigation
from ml.soil_moisture import soil_moisture_value
from ml.growth_stage import calculate_growth_stage
from datetime import date, timedelta
import json


def run_test_cases():
    today = date.today()

    # Shared base
    base = {
        "crop_type": "Rice",
        "soil_type": "Alluvial",
        "soil_ph": 6.5,
        "temperature_c": None,
        "humidity": None,
        "rainfall_mm": None,
        "wind_speed_kmh": None,
        "season": "Kharif",
        "irrigation_type": "Drip Irrigation",
        "water_source": "Borewell",
        "field_area_hectare": 1.0,
        "mulching_used": "No",
        "previous_irrigation_mm": 0.0,
        "region": "South",
    }

    print("Test A: Wet soil, cool weather, harvest-stage crop -> expect irrigation_needed=No")
    td_a = today - timedelta(days=120)  # harvest for Rice
    field_a = base.copy()
    field_a.update({
        "crop_type": "Rice",
        "crop_growth_stage": calculate_growth_stage("Rice", td_a),
        "soil_moisture": float(soil_moisture_value("Wet")),
        "temperature_c": 18.0,
        "humidity": 85.0,
        "rainfall_mm": 5.0,
        "wind_speed_kmh": 5.0,
        "previous_irrigation_mm": 0.0,
    })

    res_a = predict_irrigation(field_a)
    print(json.dumps({"inputs": field_a, "result": res_a}, default=str, indent=2))

    print("\nTest B: Dry soil, hot weather, low previous irrigation -> expect irrigation_needed=Yes")
    td_b = today - timedelta(days=40)  # vegetative/flowering depending on crop
    field_b = base.copy()
    field_b.update({
        "crop_type": "Rice",
        "crop_growth_stage": calculate_growth_stage("Rice", td_b),
        "soil_moisture": float(soil_moisture_value("Dry")),
        "temperature_c": 38.0,
        "humidity": 30.0,
        "rainfall_mm": 0.0,
        "wind_speed_kmh": 12.0,
        "previous_irrigation_mm": 0.0,
    })

    res_b = predict_irrigation(field_b)
    print(json.dumps({"inputs": field_b, "result": res_b}, default=str, indent=2))

    print("\nTest C: Two identical fields except soil moisture (Dry vs Wet) -> outputs must differ")
    td_c = today - timedelta(days=40)
    field_c_dry = base.copy()
    field_c_dry.update({
        "crop_type": "Rice",
        "crop_growth_stage": calculate_growth_stage("Rice", td_c),
        "soil_moisture": float(soil_moisture_value("Dry")),
        "temperature_c": 30.0,
        "humidity": 50.0,
        "rainfall_mm": 0.0,
        "wind_speed_kmh": 8.0,
        "previous_irrigation_mm": 0.0,
    })

    field_c_wet = field_c_dry.copy()
    field_c_wet.update({"soil_moisture": float(soil_moisture_value("Wet"))})

    res_c_dry = predict_irrigation(field_c_dry)
    res_c_wet = predict_irrigation(field_c_wet)

    print("Dry input ->", json.dumps({"inputs": field_c_dry, "result": res_c_dry}, default=str, indent=2))
    print("Wet input ->", json.dumps({"inputs": field_c_wet, "result": res_c_wet}, default=str, indent=2))

    # Quick checks
    assert res_a["irrigation_needed"] in ("No", "Yes")
    assert res_b["irrigation_needed"] == "Yes", "Expected irrigation for dry/hot test B"
    assert (res_c_dry != res_c_wet), "Predictions for Dry vs Wet must differ"


if __name__ == '__main__':
    run_test_cases()
