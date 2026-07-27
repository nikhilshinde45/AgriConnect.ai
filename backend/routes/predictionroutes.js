const dotenv = require("dotenv");
dotenv.config();
const express = require("express");
const axios = require("axios");
const router = express.Router();

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || "http://localhost:5001";

router.post("/predict-price", async (req, res) => {
    try {
        const response = await axios.post(`${ML_SERVICE_URL}/predict-price`, req.body);
        res.json({
            status: "success",
            data: response.data
        });
    } catch (error) {
        console.error("Error connecting to ML service:", error.message);
        res.status(500).json({ error: "Failed to connect to ML service", details: error.message });
    }
});

router.post("/predict-demand", async (req, res) => {
    try {
        const response = await axios.post(`${ML_SERVICE_URL}/predict-demand`, req.body);
        res.json({
            status: "success",
            data: response.data
        });
    } catch (error) {
        console.error("Error connecting to ML service:", error.message);
        res.status(500).json({ error: "Failed to connect to ML service", details: error.message });
    }
});

module.exports = router;
