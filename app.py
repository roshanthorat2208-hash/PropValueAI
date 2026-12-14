
from flask import Flask, render_template, request
import pickle
import pandas as pd

app = Flask(__name__)

# Load trained model
with open("model.pkl", "rb") as f:
    model = pickle.load(f)

# Load dataset for dropdown options
data = pd.read_csv("dataset/train.csv")

cities = sorted(data["City"].dropna().unique())
property_types = sorted(data["Property_Type"].dropna().unique())


@app.route("/")
def home():
    return render_template(
        "index.html",
        cities=cities,
        property_types=property_types
    )


@app.route("/predict", methods=["POST"])
def predict():

    # Collect form inputs
    city = request.form["City"]
    property_type = request.form["Property_Type"]

    bhk = int(request.form["BHK"])
    bathrooms = int(request.form["Bathrooms"])
    area = float(request.form["Super_Area_SqFt"])
    floors = int(request.form["Total_Floors"])
    age = int(request.form["Age_of_Property"])
    parking = int(request.form["Parking"])

    # Create DataFrame
    input_data = pd.DataFrame([{
        "City": city,
        "Property_Type": property_type,
        "BHK": bhk,
        "Bathrooms": bathrooms,
        "Super_Area_SqFt": area,
        "Total_Floors": floors,
        "Age_of_Property": age,
        "Parking": parking
    }])

    # Predict price
    prediction = round(model.predict(input_data)[0], 2)

    return render_template(
        "index.html",
        prediction=prediction,
        cities=cities,
        property_types=property_types
    )


if __name__ == "__main__":
    app.run(debug=True,use_reloader=True)
