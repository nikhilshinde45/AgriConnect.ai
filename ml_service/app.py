from flask import Flask, request,jsonify
import joblib
import pandas as pd
import numpy as np 
from flask_cors import CORS
from datetime import datetime

model, model_features = joblib.load("models/vegetable_price_predictor.pkl")
demand_model, demand_model_features = joblib.load("models/vegetable_demand_predictor.pkl")
app = Flask(__name__)

# Enable CORS so your Node.js backend or React frontend can communicate with this API
CORS(app)

def prepare_input(data, features):

    input_date = data.get('date' , datetime.today().strftime('%Y-%m-%d'))
    parsed_date = datetime.strptime(input_date, '%Y-%m-%d')

     # Extract the data from the incoming JSON request
    input_data = {
        'temperature': float(data.get('temperature', 0)),
        'rainfall': float(data.get('rainfall', 0)),
        'market demand': float(data.get('market demand', 0)),
        'seasonal factor': float(data.get('seasonal factor', 0)),
        'fuel price': float(data.get('fuel price', 0)),
        'vegetable': data.get('vegetable', 'Tomato').title(),
        'city': data.get('city', 'Mumbai').title(),
        'day of week': data.get('day of week', 'Monday').title(),
        'year': parsed_date.year,
        'month': parsed_date.month,
        'day': parsed_date.day
    }

    df = pd.DataFrame([input_data])

    # One-Hot Encode it exactly like we did during training
    categorical_columns = ["vegetable", "city", "day of week"]
    df_encoded = pd.get_dummies(df, columns=categorical_columns)

    for feature in features:
        if feature not in df_encoded.columns:
            df_encoded[feature] = 0


    
    return df_encoded[features]


@app.route("/predict-price",methods=["POST"])
def predict_price():
    try:
        data = request.json
        #prepare data in required format fo the model
        final_df = prepare_input(data,model_features)

        #predict the price using loaded .pkl model
        mean_prediction = model.predict(final_df)[0]


        # Calculate a range (min/max) based on the individual decision trees 
        # inside the Random Forest
        tree_predictions = np.array([estimator.predict(final_df)[0] for estimator
        in model.estimators_])

        lower_bound = np.min(tree_predictions)
        upper_bound = np.max(tree_predictions)

        return jsonify({
            "predicted price":round(mean_prediction,2),
            "predicted_range":{
                "min":round(lower_bound,2),
                "max": round(upper_bound,2)

            },
            "status":"success"
            
        })
    except Exception as e:
        return jsonify({"error":str(e), "status": "error"}), 500



@app.route("/predict-demand",methods=["POST"])
def predict_demand():
    try:
        data = request.json
        
        final_df = prepare_input(data,demand_model_features)
        mean_prediction = demand_model.predict(final_df)[0]

        tree_predictions = np.array([estimator.predict(final_df)[0] for estimator in
        demand_model.estimators_])
        
        lower_bound = np.min(tree_predictions)
        upper_bound = np.max(tree_predictions)
        return jsonify({
            "predicted_demand": round(mean_prediction, 2),
            "predicted_range": {
                "min": round(lower_bound, 2),
                "max": round(upper_bound, 2)
            },
            "status": "success"
        })
    except Exception as e:
        return jsonify({"error": str(e), "status": "error"}), 500




if __name__ == "__main__":
    print("Starting ML API Server on port 5001...")
    # Start the server on port 5001 so it doesn't conflict with Node.js on 5000
    app.run(debug=True, port=5001)





        


        
