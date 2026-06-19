const dotenv = require("dotenv");
dotenv.config();
const redis = require("redis");

const client = redis.createClient({
  url:process.env.REDIS_URL,
});

client.on("error",(err)=>{
  console.log("Redis Error:",err);
});

const connectRedis = async()=>{
  try{
    await client.connect();
    console.log("==========Redis connected Successfully==========");
  }catch(error){
        console.log("Redis Connection Error:", error);

  }
};

module.exports = {
  client,
  connectRedis
};