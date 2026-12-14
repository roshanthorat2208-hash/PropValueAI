
import pandas as pd
import numpy as np

from pickle import dump

from sklearn.ensemble import RandomForestRegressor

from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.preprocessing import OneHotEncoder
from sklearn.pipeline import Pipeline
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score


data = pd.read_csv("dataset/train.csv")


features = data[[
    "City",
    "Property_Type",
    "BHK",
    "Bathrooms",
    "Super_Area_SqFt",
    "Total_Floors",
    "Age_of_Property",
    "Parking"
]]

target = data["Price_INR_Lakhs"]


categorical_features = ["City", "Property_Type"]


preprocessor = ColumnTransformer(
    transformers=[
        ("categorical",
         OneHotEncoder(handle_unknown="ignore"),
         categorical_features)
    ],
    remainder="passthrough"
)

x_train, x_test, y_train, y_test = train_test_split(
    features,
    target,
    test_size=0.2,
    random_state=0
)

# Random Forest Regressor

model = Pipeline([
    ("preprocessor", preprocessor),
    ("regressor", RandomForestRegressor(
        n_estimators=200,
        max_depth=15,
        min_samples_split=10,
        min_samples_leaf=5,
        random_state=0,
        n_jobs=-1
    ))
])


model.fit(x_train, y_train)

y_pred = model.predict(x_test)


print("Training Score:",
      model.score(x_train, y_train))

print("Testing Score:",
      model.score(x_test, y_test))

print("MAE:",
      mean_absolute_error(y_test, y_pred))

print("RMSE:",
      np.sqrt(mean_squared_error(y_test, y_pred)))

f = open("model.pkl","wb")
dump(model,f)
f.close()

print("Model saved successfully!")