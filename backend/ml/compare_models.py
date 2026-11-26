import pandas as pd
import joblib

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.metrics import accuracy_score, mean_absolute_error, r2_score

from sklearn.ensemble import (
    RandomForestClassifier,
    RandomForestRegressor,
    GradientBoostingClassifier,
    GradientBoostingRegressor
)

from sklearn.linear_model import LogisticRegression, LinearRegression

from xgboost import XGBClassifier, XGBRegressor


# ============================================================
# 1. LOAD DATASET
# ============================================================

df = pd.read_csv("datasets/irrigation_dataset.csv")

print(f"Loaded {len(df)} rows, {len(df.columns)} columns")


# ============================================================
# 2. CREATE YES / NO TARGET
# ============================================================

df["irrigation_need_binary"] = df["irrigation_need"].map({
    "Low": "No",
    "Medium": "Yes",
    "High": "Yes"
})


# ============================================================
# 3. ENCODE CATEGORICAL FEATURES
# ============================================================

categorical_cols = [
    "crop_type",
    "crop_growth_stage",
    "soil_type",
    "season",
    "irrigation_type",
    "water_source",
    "mulching_used",
    "region"
]

df_encoded = pd.get_dummies(
    df,
    columns=categorical_cols,
    drop_first=False
)


# Features used by all models
feature_cols = [
    c for c in df_encoded.columns
    if c not in [
        "irrigation_need",
        "irrigation_need_binary",
        "water_required_mm"
    ]
]


# ============================================================
# 4. SAME TRAIN / TEST SPLIT FOR ALL MODELS
# ============================================================

train_df, test_df = train_test_split(
    df_encoded,
    test_size=0.2,
    stratify=df_encoded["irrigation_need"],
    random_state=42
)

print(f"Train: {len(train_df)} rows")
print(f"Test : {len(test_df)} rows")


X_train = train_df[feature_cols]
X_test = test_df[feature_cols]

y_train = train_df["irrigation_need_binary"]
y_test = test_df["irrigation_need_binary"]


# Convert Yes / No to numbers
label_encoder = LabelEncoder()

y_train_encoded = label_encoder.fit_transform(y_train)
y_test_encoded = label_encoder.transform(y_test)


# ============================================================
# 5. TRAIN THE FOUR CLASSIFIERS
# ============================================================

models = {}


print("\nTraining classifiers...")


models["Random Forest"] = RandomForestClassifier(
    random_state=42
)

models["Gradient Boosting"] = GradientBoostingClassifier(
    random_state=42
)

models["Logistic Regression"] = LogisticRegression(
    max_iter=1000,
    class_weight="balanced"
)

models["XGBoost"] = XGBClassifier(
    random_state=42,
    eval_metric="logloss"
)


classifier_results = {}


for name, model in models.items():

    if name == "Logistic Regression":

        numeric_cols = [
            "soil_ph",
            "soil_moisture",
            "temperature_c",
            "humidity",
            "rainfall_mm",
            "wind_speed_kmh",
            "field_area_hectare",
            "previous_irrigation_mm"
        ]

        scaler = StandardScaler()

        X_train_model = X_train.copy()
        X_test_model = X_test.copy()

        X_train_model[numeric_cols] = scaler.fit_transform(
            X_train_model[numeric_cols]
        )

        X_test_model[numeric_cols] = scaler.transform(
            X_test_model[numeric_cols]
        )

    else:

        X_train_model = X_train
        X_test_model = X_test

    model.fit(
        X_train_model,
        y_train_encoded
    )

    predictions = model.predict(X_test_model)

    accuracy = accuracy_score(
        y_test_encoded,
        predictions
    )

    classifier_results[name] = accuracy


# ============================================================
# 6. TRAIN THE FOUR REGRESSORS
# ============================================================

print("\nTraining regressors...")


regressors = {

    "Random Forest":
        RandomForestRegressor(random_state=42),

    "Gradient Boosting":
        GradientBoostingRegressor(random_state=42),

    "Linear Regression":
        LinearRegression(),

    "XGBoost":
        XGBRegressor(
            random_state=42,
            objective="reg:squarederror"
        )
}


# Only train regressors on irrigation-needed rows
yes_train = train_df["irrigation_need_binary"] == "Yes"
yes_test = test_df["irrigation_need_binary"] == "Yes"


X_train_yes = X_train[yes_train]
X_test_yes = X_test[yes_test]

y_train_water = train_df.loc[
    yes_train,
    "water_required_mm"
]

y_test_water = test_df.loc[
    yes_test,
    "water_required_mm"
]


regressor_results = {}


for name, model in regressors.items():

    if name == "Linear Regression":

        numeric_cols = [
            "soil_ph",
            "soil_moisture",
            "temperature_c",
            "humidity",
            "rainfall_mm",
            "wind_speed_kmh",
            "field_area_hectare",
            "previous_irrigation_mm"
        ]

        scaler = StandardScaler()

        X_train_model = X_train_yes.copy()
        X_test_model = X_test_yes.copy()

        X_train_model[numeric_cols] = scaler.fit_transform(
            X_train_model[numeric_cols]
        )

        X_test_model[numeric_cols] = scaler.transform(
            X_test_model[numeric_cols]
        )

    else:

        X_train_model = X_train_yes
        X_test_model = X_test_yes

    model.fit(
        X_train_model,
        y_train_water
    )

    predictions = model.predict(
        X_test_model
    )

    mae = mean_absolute_error(
        y_test_water,
        predictions
    )

    r2 = r2_score(
        y_test_water,
        predictions
    )

    regressor_results[name] = {
        "MAE": mae,
        "R2": r2
    }


# ============================================================
# 7. FINAL COMPARISON
# ============================================================

print("\n")
print("=" * 70)
print("FINAL MODEL COMPARISON")
print("=" * 70)

print("\nCLASSIFICATION")
print("-" * 70)

print(
    f"{'Model':25s} {'Accuracy':>12s}"
)

print("-" * 70)

for name, accuracy in classifier_results.items():

    print(
        f"{name:25s} {accuracy * 100:>10.2f}%"
    )


print("\nREGRESSION")
print("-" * 70)

print(
    f"{'Model':25s} {'MAE (mm)':>12s} {'R²':>12s}"
)

print("-" * 70)

for name, result in regressor_results.items():

    print(
        f"{name:25s} "
        f"{result['MAE']:>10.2f} "
        f"{result['R2']:>10.3f}"
    )


# ============================================================
# 8. FIND WINNER
# ============================================================

best_classifier = max(
    classifier_results,
    key=classifier_results.get
)

best_regressor = min(
    regressor_results,
    key=lambda x: regressor_results[x]["MAE"]
)


print("\n")
print("=" * 70)
print("WINNERS")
print("=" * 70)

print(
    f"Best Classifier : {best_classifier}"
)

print(
    f"Best Regressor  : {best_regressor}"
)