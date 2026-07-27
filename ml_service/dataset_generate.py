import pandas as pd
import numpy as np
import random
from datetime import datetime, timedelta


# Function to generate synthetic vegetable price dataset
def generate_synthetic_data(num_records=2000):

    # Set random seeds for reproducibility
    np.random.seed(42)
    random.seed(42)

    # Vegetables
    vegetables = [
        "Tomato",
        "Potato",
        "Onion",
        "Cabbage",
        "Carrot"
    ]

    # Average base prices (₹/kg)
    vegetable_base_price = {
        "Tomato": 40,
        "Potato": 25,
        "Onion": 30,
        "Cabbage": 35,
        "Carrot": 50
    }

    # Average daily demand (kg) per vegetable
    vegetable_base_demand = {
        "Tomato": 1800,
        "Potato": 2000,
        "Onion": 1700,
        "Cabbage": 800,
        "Carrot": 600
    }

    # Cities
    cities = [
        "Pune",
        "Mumbai",
        "Delhi",
        "Bangalore",
        "Hyderabad",
        "Chennai"
    ]

    # Demand contribution of each city
    city_demand = {
        "Mumbai": 200,
        "Delhi": 180,
        "Bangalore": 160,
        "Hyderabad": 130,
        "Chennai": 150,
        "Pune": 120
    }

    # Weekdays
    days = [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday"
    ]

    # Store records
    data = []

    # Dataset start date
    start_date = datetime(2023, 1, 1)

    # Generate records
    for _ in range(num_records):

        # Random date
        date = start_date + timedelta(days=random.randint(0, 365))

        # Weather
        temperature = round(random.uniform(15, 40), 1)
        rainfall = round(random.uniform(0, 100), 1)

        # Seasonal factor
        seasonal_factor = round(random.uniform(0.5, 1.5), 2)

        # Fuel price
        fuel_price = round(random.uniform(90, 110), 2)

        # Vegetable
        vegetable = random.choice(vegetables)

        # City
        city = random.choice(cities)

        # Day
        day_of_week = random.choice(days)

        # Weekend demand increase
        if day_of_week in ["Saturday", "Sunday"]:
            day_adjustment = 80
        elif day_of_week == "Friday":
            day_adjustment = 40
        else:
            day_adjustment = 0

        # Base demand (calculated from multiple real-world factors)
        base_demand = (
            vegetable_base_demand[vegetable]
            + city_demand[city]
            + (temperature * 8)
            - (rainfall * 4)
            + day_adjustment
            + random.uniform(-80, 80)
        )

        # Market demand calculation (Unchanged)
        market_demand = round(
            max(
                base_demand * seasonal_factor
                - (rainfall * 3)
                + (temperature * 2)
                - ((fuel_price - 100) * 5)
                + city_demand[city]
                + day_adjustment
                + random.uniform(-50, 50),
                100
            ),
            2
        )

        # Vegetable base price with slight variation restored to hit ~0.88 R²
        base_price = (
            vegetable_base_price[vegetable]
            + random.uniform(-3, 3)
        )

        # Final price calculation (Unchanged structure)
        price = (
            base_price
            + (fuel_price * 0.10)
            + (market_demand * 0.01)
            - (seasonal_factor * 10)
            + (rainfall * 0.02)
            - (temperature * 0.05)
            + random.uniform(-1, 1)
        )

        # Ensure realistic minimum price
        price = round(max(price, 10), 2)

        # Store record
        data.append([
            date.strftime("%Y-%m-%d"),
            temperature,
            rainfall,
            market_demand,
            seasonal_factor,
            fuel_price,
            vegetable,
            city,
            day_of_week,
            price
        ])

    # Create DataFrame
    df = pd.DataFrame(
        data,
        columns=[
            "date",
            "temperature",
            "rainfall",
            "market demand",
            "seasonal factor",
            "fuel price",
            "vegetable",
            "city",
            "day of week",
            "price"
        ]
    )

    return df


# Main Program
if __name__ == "__main__":

    print("Generating synthetic dataset...")
    df = generate_synthetic_data(2000)
    df.to_csv("vegetable_prices_city_dataset.csv", index=False)
    print("Successfully created 'vegetable_prices_city_dataset.csv' with 2000 records.")
