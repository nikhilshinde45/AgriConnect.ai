const dotenv = require("dotenv");
dotenv.config();
const mongoose = require("mongoose");

const connecToDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("==========MONGODB CONNECTED==========");
  } catch (error) {
    console.log(error);
  }
};

module.exports = connecToDB ;
