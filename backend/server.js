const dotenv = require("dotenv");
dotenv.config();
const express = require("express");
const app = express();
const cookieParser = require("cookie-parser");
const connecToDB = require("./configs/dbconfig");
const {connectRedis} = require("./configs/redisconfig");
const userRoutes = require("./routes/useroutes");
const adminRoutes = require("./routes/adminRoutes");
const customerRoutes = require("./routes/customerRoutes");
const farmerRoutes = require("./routes/farmerRoutes");
const paymentRoutes = require("./routes/paymentRoutes");


//middlewares
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({extended:true}));

// app.use("/",(req,res)=>{

//   res.send("Agriconnect backend");

// });



app.use("/api/users",userRoutes);
app.use("/api/admin",adminRoutes);
app.use("/api/customer",customerRoutes);
app.use("/api/farmer",farmerRoutes);
app.use("/api/payment",paymentRoutes);




const PORT = process.env.PORT || 5000;

app.listen(PORT,()=>{
  connecToDB();
  connectRedis();
  console.log(`Server is running at http://localhost:${PORT}`);
});






