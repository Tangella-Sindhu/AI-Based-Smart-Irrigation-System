# Handle dataset loading, cleaning, encoding, and train/test split.
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder

# Load dataset
df = pd.read_csv("datasets/irrigation_prediction.csv")

print("Original dataset shape:", df.shape)
print("Rows with missing values:", df.isnull().any(axis=1).sum())
print("Duplicate rows:", df.duplicated().sum())

# Categorical features selected for Random Forest
categorical_features = [
    "Soil_Type",
    "Crop_Type",
    "Crop_Growth_Stage",
    "Season",
    "Irrigation_Type",
    "Water_Source",
    "Region"
]

# Store encoders
encoders = {}

# Encode each categorical feature
for column in categorical_features:
    encoder = LabelEncoder()
    df[column] = encoder.fit_transform(df[column].astype(str))
    encoders[column] = encoder

# Display the mappings
print("\nEncoding mappings:")

for column, encoder in encoders.items():
    print(f"\n{column}")
    for value, number in zip(encoder.classes_, encoder.transform(encoder.classes_)):
        print(f"  {value} -> {number}")

print("\nEncoding completed successfully.")

# Features selected for Random Forest
feature_columns = [
    "Soil_Type",
    "Temperature_C",
    "Humidity",
    "Rainfall_mm",
    "Sunlight_Hours",
    "Wind_Speed_kmh",
    "Crop_Type",
    "Crop_Growth_Stage",
    "Season",
    "Irrigation_Type",
    "Water_Source",
    "Region"
]

# Separate input features and target
X = df[feature_columns]
y = df["Irrigation_Need"]

from sklearn.model_selection import train_test_split

# First split: 70% training, 30% temporary
X_train, X_temp, y_train, y_temp = train_test_split(
    X,
    y,
    test_size=0.30,
    random_state=42,
    stratify=y
)

# Second split: divide the 30% temporary set equally
# 15% validation and 15% test
X_val, X_test, y_val, y_test = train_test_split(
    X_temp,
    y_temp,
    test_size=0.50,
    random_state=42,
    stratify=y_temp
)

print("\nDataset split:")
print("Training:", X_train.shape)
print("Validation:", X_val.shape)
print("Test:", X_test.shape)

print("\nTraining target distribution:")
print(y_train.value_counts())

print("\nValidation target distribution:")
print(y_val.value_counts())

print("\nTest target distribution:")
print(y_test.value_counts())

print("\nFeature matrix shape:", X.shape)
print("Target shape:", y.shape)

print("\nFeatures used:")
for column in feature_columns:
    print("-", column)

print("\nTarget values:")
print(y.value_counts())