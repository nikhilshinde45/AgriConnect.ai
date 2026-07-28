# AgriConnect 🌱

AgriConnect is an AI-powered agricultural marketplace that helps farmers and consumers while providing intelligent market insights. It empowers farmers to manage products, receive and manage orders, predict recommended selling prices, predict market demand, and estimate future revenue using AI. Customers can seamlessly purchase fresh produce directly from farmers.

## 🚀 Features

### For Farmers
* **Product Management:** Add, edit, and manage produce listings including shelf life and bulk discount options.
* **Order Management:** Receive and manage incoming orders from customers.
* **AI Insights & Analytics:** 
  * AI Recommended Selling Price Prediction
  * Market Demand Prediction
  * Future Revenue Estimation based on predicted selling price and available stock
  * Dashboard Analytics

### For Customers
* **Marketplace:** Purchase fresh produce directly from farmers with advanced search and filtering.
* **Smart Cart & Checkout:** Add items to cart and seamlessly checkout.
* **Dynamic Delivery Calculation:** Automatically calculates delivery fees based on the actual road distance from the Hub to the delivery address.
* **Secure Payments:** Integrated with Razorpay for secure payments (Cards, UPI, NetBanking).
* **Detailed Receipts:** View and print detailed order receipts with cost breakdowns.

### For Delivery Personnel
* **Order Assignment:** View assigned deliveries.
* **Secure Delivery:** OTP-based verification to ensure the order is delivered to the right customer.

## 🧠 AI Features
* Recommended Selling Price Prediction
* Market Demand Prediction
* Future Revenue Estimation
* Price Range Recommendation

## 🔒 Security Features
* JWT Authentication
* Password Hashing using bcrypt
* OTP Verification using SendGrid
* Redis-based OTP Expiration
* Protected Farmer, Customer, and Delivery Routes
* Razorpay Payment Verification

## 🛠️ Technology Stack

**Backend:**
* Node.js
* Express.js
* MongoDB (Mongoose)
* Redis (OTP Caching & Temporary Data Storage)
* JWT Authentication
* SendGrid (OTP Email Service)
* Razorpay Payment Gateway

**Frontend:**
* React.js
* Vite
* Tailwind CSS


**Machine Learning Service:**
* Python
* Flask
* Scikit-Learn
* Pandas
* NumPy
* Random Forest Regression

## 🗄️ Redis Details
Redis is integrated into the architecture specifically for:
* OTP Caching
* Temporary User Registration Data
* Automatic OTP Expiration using TTL

## 🏗️ System Architecture

```text
React Frontend
        │
        ▼
Node.js + Express Backend
        │
        ├── MongoDB
        ├── Redis
        ├── SendGrid
        ├── Razorpay
        │
        ▼
Flask ML Service
        │
        ▼
Random Forest Models
```

## 🤖 Machine Learning API

The ML service exposes the following intelligent endpoints:

### `POST /predict-price`
**Returns:**
* Recommended Selling Price
* Minimum Price
* Maximum Price

### `POST /predict-demand`
**Returns:**
* Predicted Market Demand

## 📊 Dataset

The ML models are trained on a synthetic agricultural dataset generated using realistic domain-inspired relationships between:
* Temperature
* Rainfall
* Fuel Price
* Seasonal Factor
* Vegetable Type
* City
* Day of Week
* Market Demand
* Selling Price

*Note: The ML pipeline is completely independent of the dataset and can be retrained with real agricultural market data in the future without changing the application architecture.*

## 📁 Project Structure

The repository is divided into three main microservices:

* `/frontend` - The React application for Farmers, Customers, and Delivery Boys.
* `/backend` - The Node.js REST API handling users, products, orders, and payments.
* `/ml_service` - The Python Flask API hosting the trained Machine Learning models for price and demand prediction.

## ⚙️ Local Development Setup

### Prerequisites
* Node.js (v18+)
* Python (v3.9+)
* MongoDB Account
* Redis Server (Local or Cloud like Upstash)
* Razorpay Account
* SendGrid Account & API Key

### 1. Backend Setup
```bash
cd backend
npm install
```
Create a `.env` file in the `backend` directory:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SEC=your_jwt_secret
SENDGRID_API_KEY=your_sendgrid_key
REDIS_URL=your_redis_connection_url
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_secret
ML_SERVICE_URL=http://localhost:5001
```
Start the backend server:
```bash
npm run dev
```

### 2. Machine Learning Service Setup
```bash
cd ml_service
pip install -r requirements.txt
```
Start the ML Flask server:
```bash
python app.py
```
*(Runs on port 5001 by default)*

### 3. Frontend Setup
```bash
cd frontend
npm install
```
Create a `.env` file in the `frontend` directory:
```env
VITE_API_URL=http://localhost:5000/api
```
Start the frontend development server:
```bash
npm run dev
```

## 👨‍💻 Author

Developed by **Nikhil Shinde**

If you have any questions, suggestions, or feedback regarding this project, feel free to open an issue on GitHub or contact me directly.

**Email:** nikhilshinde451807@gmail.com

**GitHub:** https://github.com/nikhilshinde45


