"""
MODEL 3 OF 4: LOGISTIC REGRESSION (classifier) + LINEAR REGRESSION (regressor)
================================================================================
Note: Logistic Regression only does classification. There is no "Logistic
Regression regressor" - for the water-amount prediction we use Linear
Regression instead, its natural counterpart. Worth confirming with your
mentor that this is what was meant by the original spec.

What makes this different from Random Forest / Gradient Boosting?
Those models are tree-based and don't care about the scale of your numbers.
Logistic/Linear Regression do actual math directly on the numbers, so a
column like field_area_hectare (0.5-15) sitting next to previous_irrigation_mm
(0-100) would unfairly dominate just because its numbers are bigger. This is
why there's an EXTRA STEP here (scaling) that the tree models didn't need.
"""

import pandas as pd
import joblib
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression, LinearRegression
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.metrics import accuracy_score, classification_report, mean_absolute_error, r2_score

# -----------------------------------------------------------------
# STEP 1: Load the cleaned dataset
# -----------------------------------------------------------------
df = pd.read_csv("datasets/irrigation_dataset.csv")
print(f"Loaded {df.shape[0]} rows, {df.shape[1]} columns")

# -----------------------------------------------------------------
# STEP 2: Build the Yes/No target (same rule as every other model)
# -----------------------------------------------------------------
df["irrigation_need_binary"] = df["irrigation_need"].map({"Low": "No", "Medium": "Yes", "High": "Yes"})

# -----------------------------------------------------------------
# STEP 3: Encode text columns into numbers (same as every other model)
# -----------------------------------------------------------------
categorical_cols = ["crop_type", "crop_growth_stage", "soil_type", "season",
                     "irrigation_type", "water_source", "mulching_used", "region"]
df_encoded = pd.get_dummies(df, columns=categorical_cols, drop_first=False)

feature_cols = [c for c in df_encoded.columns
                 if c not in ["irrigation_need", "irrigation_need_binary", "water_required_mm"]]

# -----------------------------------------------------------------
# STEP 4: Split (identical random_state=42 split used by every model,
# so results are directly comparable)
# -----------------------------------------------------------------
train_df, test_df = train_test_split(
    df_encoded, test_size=0.2, stratify=df_encoded["irrigation_need"], random_state=42
)
print(f"Train: {len(train_df)} rows | Test: {len(test_df)} rows")

X_train, X_test = train_df[feature_cols].copy(), test_df[feature_cols].copy()

# -----------------------------------------------------------------
# STEP 5 (NEW - only needed for this model): Scale numeric columns
# Fit on train only, then apply the same transform to test.
# -----------------------------------------------------------------
numeric_cols = ["soil_ph", "soil_moisture", "temperature_c", "humidity", "rainfall_mm",
                 "wind_speed_kmh", "field_area_hectare", "previous_irrigation_mm"]

scaler = StandardScaler()
X_train[numeric_cols] = scaler.fit_transform(X_train[numeric_cols])
X_test[numeric_cols] = scaler.transform(X_test[numeric_cols])
print(f"Scaled {len(numeric_cols)} numeric columns (fit on train only)")

# ===================================================================
# PART A: TRAIN THE CLASSIFIER (Yes / No) - Logistic Regression
# ===================================================================
print("\n--- Training Logistic Regression CLASSIFIER (Yes/No) ---")

label_encoder = LabelEncoder()
y_train_clf = label_encoder.fit_transform(train_df["irrigation_need_binary"])
y_test_clf = label_encoder.transform(test_df["irrigation_need_binary"])

# class_weight="balanced" because Logistic Regression is more sensitive
# to the 59%/41% class imbalance than the tree models are
clf = LogisticRegression(max_iter=1000, class_weight="balanced")
clf.fit(X_train, y_train_clf)

clf_preds = clf.predict(X_test)
accuracy = accuracy_score(y_test_clf, clf_preds)
print(f"Accuracy: {accuracy:.1%}")
print("\nDetailed breakdown per class:")
print(classification_report(y_test_clf, clf_preds, target_names=label_encoder.classes_))

# ===================================================================
# PART B: TRAIN THE REGRESSOR (mm of water) - Linear Regression
# Trained only on rows where irrigation was actually needed.
# ===================================================================
print("\n--- Training Linear Regression REGRESSOR (mm of water) ---")

yes_rows_train = train_df["irrigation_need_binary"] == "Yes"
yes_rows_test = test_df["irrigation_need_binary"] == "Yes"

reg = LinearRegression()
reg.fit(X_train[yes_rows_train], train_df.loc[yes_rows_train, "water_required_mm"])

reg_preds = reg.predict(X_test[yes_rows_test])
actual_mm = test_df.loc[yes_rows_test, "water_required_mm"]

mae = mean_absolute_error(actual_mm, reg_preds)
r2 = r2_score(actual_mm, reg_preds)
print(f"Average error: {mae:.2f} mm")
print(f"R2 score: {r2:.3f}")

# -----------------------------------------------------------------
# STEP 6: Save everything - including the scaler, which you'll need
# again at prediction time since this model expects scaled input
# -----------------------------------------------------------------
joblib.dump(clf, "logistic_regression_classifier.pkl")
joblib.dump(reg, "linear_regression_regressor.pkl")
joblib.dump(scaler, "lr_scaler.pkl")  # separate scaler file, specific to this model
print("\nSaved: logistic_regression_classifier.pkl, linear_regression_regressor.pkl, lr_scaler.pkl")
print("(label_encoder.pkl and feature_columns.pkl already exist from the RF script - reused as-is)")

# ===================================================================
# STEP 7: Demo - full output format (Yes/No + liters if Yes + best time if Yes)
# ===================================================================
print("\n--- Sample predictions in the FULL final output format ---")

yes_test_idx = test_df[test_df["irrigation_need_binary"] == "Yes"].sample(3, random_state=1).index
no_test_idx = test_df[test_df["irrigation_need_binary"] == "No"].sample(2, random_state=1).index
sample_idx = yes_test_idx.append(no_test_idx)

X_sample = X_test.loc[sample_idx]  # already scaled version
sample_raw = df.loc[test_df.loc[sample_idx].index]  # readable version for display

sample_binary_preds = label_encoder.inverse_transform(clf.predict(X_sample))


def demo_best_time(temperature_c, wind_speed_kmh, humidity):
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