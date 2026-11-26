"""
MODEL 4 OF 4: XGBOOST
======================
What is XGBoost?
Like Gradient Boosting, it builds trees one at a time, each fixing the
previous one's mistakes. XGBoost adds extra optimizations (regularization
to avoid overfitting, faster training) on top of that same idea, which is
why it's usually the strongest of the tree-based models and is widely used
in real agricultural ML systems.
"""

import pandas as pd
import joblib
from sklearn.model_selection import train_test_split
from xgboost import XGBClassifier, XGBRegressor
from sklearn.preprocessing import LabelEncoder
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
# STEP 3: Encode text columns (same as every other model)
# -----------------------------------------------------------------
categorical_cols = ["crop_type", "crop_growth_stage", "soil_type", "season",
                     "irrigation_type", "water_source", "mulching_used", "region"]
df_encoded = pd.get_dummies(df, columns=categorical_cols, drop_first=False)
print(f"After encoding: {df_encoded.shape[1]} columns")

feature_cols = [c for c in df_encoded.columns
                 if c not in ["irrigation_need", "irrigation_need_binary", "water_required_mm"]]

# -----------------------------------------------------------------
# STEP 4: Split (identical random_state=42 split used by every model)
# -----------------------------------------------------------------
train_df, test_df = train_test_split(
    df_encoded, test_size=0.2, stratify=df_encoded["irrigation_need"], random_state=42
)
print(f"Train: {len(train_df)} rows | Test: {len(test_df)} rows")

X_train, X_test = train_df[feature_cols], test_df[feature_cols]

# ===================================================================
# PART A: TRAIN THE CLASSIFIER (Yes / No)
# ===================================================================
print("\n--- Training XGBoost CLASSIFIER (Yes/No) ---")

label_encoder = LabelEncoder()
y_train_clf = label_encoder.fit_transform(train_df["irrigation_need_binary"])
y_test_clf = label_encoder.transform(test_df["irrigation_need_binary"])

clf = XGBClassifier(random_state=42, eval_metric="logloss")
clf.fit(X_train, y_train_clf)

clf_preds = clf.predict(X_test)
accuracy = accuracy_score(y_test_clf, clf_preds)
print(f"Accuracy: {accuracy:.1%}")
print("\nDetailed breakdown per class:")
print(classification_report(y_test_clf, clf_preds, target_names=label_encoder.classes_))

# ===================================================================
# PART B: TRAIN THE REGRESSOR (mm of water)
# Trained only on rows where irrigation was actually needed.
# ===================================================================
print("\n--- Training XGBoost REGRESSOR (mm of water) ---")

yes_rows_train = train_df["irrigation_need_binary"] == "Yes"
yes_rows_test = test_df["irrigation_need_binary"] == "Yes"

reg = XGBRegressor(random_state=42)
reg.fit(X_train[yes_rows_train], train_df.loc[yes_rows_train, "water_required_mm"])

reg_preds = reg.predict(X_test[yes_rows_test])
actual_mm = test_df.loc[yes_rows_test, "water_required_mm"]

mae = mean_absolute_error(actual_mm, reg_preds)
r2 = r2_score(actual_mm, reg_preds)
print(f"Average error: {mae:.2f} mm")
print(f"R2 score: {r2:.3f}")

# -----------------------------------------------------------------
# STEP 5: Save both trained models
# -----------------------------------------------------------------
joblib.dump(clf, "xgboost_classifier.pkl")
joblib.dump(reg, "xgboost_regressor.pkl")
print("\nSaved: xgboost_classifier.pkl, xgboost_regressor.pkl")
print("(label_encoder.pkl and feature_columns.pkl already exist - reused as-is)")

# ===================================================================
# STEP 6: Demo - full output format (Yes/No + liters if Yes + best time if Yes)
# ===================================================================
print("\n--- Sample predictions in the FULL final output format ---")

yes_test_idx = test_df[test_df["irrigation_need_binary"] == "Yes"].sample(3, random_state=1).index
no_test_idx = test_df[test_df["irrigation_need_binary"] == "No"].sample(2, random_state=1).index
sample_idx = yes_test_idx.append(no_test_idx)

X_sample = test_df.loc[sample_idx, feature_cols]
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