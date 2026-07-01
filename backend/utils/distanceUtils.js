const dotenv = require("dotenv");
dotenv.config();
const axios = require("axios");

const getRoadDistance = async (startLat, startLon, endLat, endLon) => {
  try {
    const response = await axios.post(
      "https://api.openrouteservice.org/v2/directions/driving-car",
      {
        coordinates: [
          [startLon, startLat],
          [endLon, endLat],
        ],
      },
      {
        headers: {
          Authorization: process.env.ORS_API_KEY,
          "Content-Type": "application/json",
        },
      },
    );

    const summary = response.data.routes[0].summary;
    return {
      distanceInKm: summary.distance / 1000,
      durationInMinutes: summary.duration / 60,
    };
  } catch (error) {
    throw new Error("Failed to calculate road distance");
  }
};

module.exports = {
  getRoadDistance
};
