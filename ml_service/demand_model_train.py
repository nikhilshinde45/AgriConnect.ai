import pandas as pd
import numpy as np 
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error,r2_score
import joblib
import os

#Dataset
print("Loading dataset...")
df = pd.read_csv("vegetable_prices_city_dataset.csv")

#cleaning of column names
df.columns = df.columns.str.strip().str.lower()


if "date" in df.columns:
    df.drop("date", axis=1, inplace=True)
if "price" in df.columns:
    df.drop("price", axis=1,inplace=True)


#One-hot encoding categorical columns
categorical_columns = ["vegetable","city","day of week"]
df = pd.get_dummies(df,columns=categorical_columns,drop_first=True)

df.fillna(df.mean(), inplace=True)

#split features and target
x = df.drop("market demand", axis=1)
y = df["market demand"]


x_train,x_test,y_train,y_test = train_test_split(x,y,test_size=0.2,random_state=42)

#model training
model = RandomForestRegressor(
    n_estimators=200,
    min_samples_split=5,
    min_samples_leaf=2,
    random_state=42
)

model.fit(x_train,y_train)

#Evaluation
y_pred = model.predict(x_test)
mse = mean_squared_error(y_test,y_pred)
r2 = r2_score(y_test,y_pred)

print(f"Mean Squared Error: {mse}")
print(f"R2 Score:{r2}")


feature_importance = pd.DataFrame({
    'feature': x_train.columns,
    'importance':model.feature_importances_
}).sort_values('importance',ascending=False)


print("\nTop Features by Importance:")
print(feature_importance.head(10))


os.makedirs('models',exist_ok=True)
model_filename = "models/vegetable_demand_predictor.pkl"
joblib.dump((model,x_train.columns.tolist()),model_filename)
print(f"\nDemand model and feature list saved as {model_filename}")