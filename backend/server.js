const dotenv = require("dotenv");
dotenv.config();
const express = require("express");
const app = express();
const cookieParser = require("cookie-parser");
const connecToDB = require("./configs/dbconfig");
const {connectRedis} = require("./configs/redisconfig");



//middlewares
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({extended:true}));

app.use("/",(req,res)=>{

  res.send("Agriconnect backend");

});




const PORT = process.env.PORT || 5000;

app.listen(PORT,()=>{
  connecToDB();
  connectRedis();
  console.log(`Server is running at http://localhost:${PORT}`);
});






