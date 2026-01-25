const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");
require("dotenv").config();
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");

const app = express();
const port = process.env.PORT || 5000;

//middleware
app.use(
  cors({
    origin: ["http://localhost:5173"],
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());


//middleware
// const logger = async (req,res,next)=>{
//   console.log('called', req.host, req.originalUrl);
// }
const tokenVerify = async (req,res,next)=>{
  const token = req.cookies?.token;
  console.log('value of token in middleware', token);
  if(!token){
    return res.status(401).send({message:'Unauthorize'})
  }
  jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err,decoded)=>{
    if(err){
      console.log(err);
      return res.status(401).send({message:'Unauthorize'})
    }
    console.log('value in the token',decoded)
    req.user = decoded;
    next()
  })
}
