const axios = require("axios");
const getLocationCoordinates = async (address) => {
  try {

    //https://nominatim.openstreetmap.org/search?q=Latur&format=json&limit=1
    const response = await axios.get(
      "https://nominatim.openstreetmap.org/search",
      {
        params: {
          q: address,
          format: "json",
          limit: 1,
        },
        headers: {
          "User-Agent": "AgriConnect/1.0",
        },
      },
    );
    if (!response.data || response.data.length === 0) {
      console.log(`Location not found for address: ${address}, using default Pune coordinates`);
      return { latitude: 18.5204, longitude: 73.8567 };
    }
    return {
      latitude: Number(response.data[0].lat),
      longitude: Number(response.data[0].lon),
    };
  } catch (error) {
    console.error("Location Coordinates Error: ", error.message);
    console.log("Using default Pune coordinates due to error");
    return { latitude: 18.5204, longitude: 73.8567 };
  }
};

module.exports = {
  getLocationCoordinates,
};
