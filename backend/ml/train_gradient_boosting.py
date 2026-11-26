"""
MODEL 2 OF 4: GRADIENT BOOSTING
=================================
Trains TWO models from the same cleaned dataset:
  1. A CLASSIFIER  -> answers "does this field need irrigation?" (Yes/No)
  2. A REGRESSOR    -> answers "how much water, in mm?" (only meaningful if #1 said Yes)

What is Gradient Boosting?
Like Random Forest, it also builds many small decision trees. The difference
is HOW they're built: instead of building all trees independently and voting,
Gradient Boosting builds trees one at a time, and each new tree specifically
tries to fix the mistakes the previous trees made. This usually makes it more
accurate than Random Forest, but it trains slower and can overfit more easily
if not careful.
"""

import pandas as pd
import joblib
from sklearn.model_selection import train_test_split
from sklearn.ensemble import GradientBoostingClassifier, GradientBoostingRegressor
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import accuracy_score, classification_report, mean_absolute_error, r2_score

# -----------------------------------------------------------------
# STEP 1: Load the cleaned dataset
# -----------------------------------------------------------------
df = pd.read_csv("datasets/irrigation_dataset.csv")
print(f"Loaded {df.shape[0]} rows, {df.shape[1]} columns")

# -----------------------------------------------------------------
# STEP 2: Build the Yes/No target
# Rule: Low -> No, Medium/High -> Yes (decided earlier, kept consistent)
# -----------------------------------------------------------------
df["irrigation_need_binary"] = df["irrigation_need"].map({"Low": "No", "Medium": "Yes", "High": "Yes"})

# -----------------------------------------------------------------
# STEP 3: Encode text columns into numbers
# Models can't read words like "Rice" or "Sandy" directly - one-hot
# encoding turns each category into its own 0/1 column.
# -----------------------------------------------------------------
categorical_cols = ["crop_type", "crop_growth_stage", "soil_type", "season",
                     "irrigation_type", "water_source", "mulching_used", "region"]
df_encoded = pd.get_dummies(df, columns=categorical_cols, drop_first=False)
print(f"After encoding: {df_encoded.shape[1]} columns")

# The list of columns the model is actually allowed to look at.
# (Targets are excluded here so the model can't "cheat" by seeing the answer.)
feature_cols = [c for c in df_encoded.columns
                 if c not in ["irrigation_need", "irrigation_need_binary", "water_required_mm"]]

# -----------------------------------------------------------------
# STEP 4: Split into training data (learn from this) and test data
# (never seen during training - used only to check how good the model is)
# -----------------------------------------------------------------
train_df, test_df = train_test_split(
    df_encoded, test_size=0.2, stratify=df_encoded["irrigation_need"], random_state=42
)
# Also split the original (unencoded) rows the same way, purely so we can
# print readable crop names later - never used for training, display only.
train_raw, test_raw = train_test_split(
    df, test_size=0.2, stratify=df["irrigation_need"], random_state=42
)
print(f"Train: {len(train_df)} rows | Test: {len(test_df)} rows")

X_train, X_test = train_df[feature_cols], test_df[feature_cols]

# ========================================================================
# PART A: TRAIN THE CLASSIFIER (Yes / No)
# ========================================================================
print("\n--- Training Gradient Boosting CLASSIFIER (Yes/No) ---")

label_encoder = LabelEncoder()
y_train_clf = label_encoder.fit_transform(train_df["irrigation_need_binary"])  # Yes/No -> 1/0
y_test_clf = label_encoder.transform(test_df["irrigation_need_binary"])

clf = GradientBoostingClassifier(random_state=42)
clf.fit(X_train, y_train_clf)

clf_preds = clf.predict(X_test)
accuracy = accuracy_score(y_test_clf, clf_preds)
print(f"Accuracy: {accuracy:.1%}  (how often the Yes/No prediction was correct)")
print("\nDetailed breakdown per class:")
print(classification_report(y_test_clf, clf_preds, target_names=label_encoder.classes_))

# ========================================================================
# PART B: TRAIN THE REGRESSOR (how many mm of water)
# Trained ONLY on rows where irrigation was actually needed - no point
# teaching it to predict a water amount for fields that don't need water.
# ========================================================================
print("\n--- Training Gradient Boosting REGRESSOR (mm of water) ---")

yes_rows_train = train_df["irrigation_need_binary"] == "Yes"
yes_rows_test = test_df["irrigation_need_binary"] == "Yes"

reg = GradientBoostingRegressor(random_state=42)
reg.fit(X_train[yes_rows_train], train_df.loc[yes_rows_train, "water_required_mm"])

reg_preds = reg.predict(X_test[yes_rows_test])
actual_mm = test_df.loc[yes_rows_test, "water_required_mm"]

mae = mean_absolute_error(actual_mm, reg_preds)
r2 = r2_score(actual_mm, reg_preds)
print(f"Average error: {mae:.2f} mm  (how far off predictions are, on average)")
print(f"R2 score: {r2:.3f}  (1.0 = perfect fit, 0 = useless - closer to 1 is better)")

# -----------------------------------------------------------------
# STEP 5: Save both trained models so you don't have to retrain every time
# -----------------------------------------------------------------
joblib.dump(clf, "gradient_boosting_classifier.pkl")
joblib.dump(reg, "gradient_boosting_regressor.pkl")
joblib.dump(label_encoder, "label_encoder.pkl")
joblib.dump(feature_cols, "feature_columns.pkl")  # remember exact column order/names for later use
print("\nSaved: gradient_boosting_classifier.pkl, gradient_boosting_regressor.pkl, label_encoder.pkl, feature_columns.pkl")

# ========================================================================
# STEP 6: Demo - the FULL output format your app needs
# (Yes/No + liters if Yes + best irrigation time if Yes)
# ========================================================================
print("\n--- Sample predictions in the FULL final output format ---")

# Force the demo to include both a Yes case and a No case, instead of
# leaving it to random luck, so you actually see every part of the output.
yes_test_idx = test_df[test_df["irrigation_need_binary"] == "Yes"].sample(3, random_state=1).index
no_test_idx = test_df[test_df["irrigation_need_binary"] == "No"].sample(2, random_state=1).index
sample_idx = yes_test_idx.append(no_test_idx)

X_sample = test_df.loc[sample_idx, feature_cols]
sample_raw = test_raw.loc[sample_idx]  # readable version, for display only

sample_binary_preds = label_encoder.inverse_transform(clf.predict(X_sample))


def demo_best_time(temperature_c, wind_speed_kmh, humidity):
    """
    Same rule-based logic as the real timing module (timing_module.py),
    using the day's own weather instead of a real hourly OpenWeatherMap
    forecast, since this script only has daily-level weather columns.
    In your actual backend, replace this with the real forecast call.
    """
    if temperature_c >= 35 or wind_speed_kmh >= 20:
        return "Evening (6-8 PM)", "High heat/wind - evening reduces evaporation loss"
    elif humidity >= 80:
        return "Early Morning (5-8 AM)", "High humidity - morning lets leaves dry, lowers disease risk"
    else:
        return "Early Morning (6-9 AM)", "Standard best practice - lowest evaporation loss"


for i, idx in enumerate(sample_idx):
    row = sample_raw.loc[idx]
    crop_info = f"{row['crop_type']}, {row['field_area_hectare']:.1f} ha"
    if sample_binary_preds[i] == "Yes":
        mm_pred = reg.predict(X_sample.loc[[idx]])[0]
        liters = mm_pred * row["field_area_hectare"] * 10000
        best_time, reason = demo_best_time(row["temperature_c"], row["wind_speed_kmh"], row["humidity"])
        print(f"\nField ({crop_info})")
        print(f"  Irrigation needed          : Yes")
        print(f"  Water for THIS irrigation  : {liters:,.0f} liters")
        print(f"  Best time                  : {best_time}")
        print(f"  Reason                     : {reason}")
    else:
        print(f"\nField ({crop_info})")
        print(f"  Irrigation needed          : No")
        print(f"  Water for THIS irrigation  : - (not applicable)")
        print(f"  Best time                  : - (not applicable)")