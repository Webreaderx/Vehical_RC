const express=require('express');
const app=express();
const path=require('path');
const cookieParser=require('cookie-parser');
const jwt=require('jsonwebtoken');
const userRouter=require("./routes/userRouter");
const adminRouter=require("./routes/adminRouter");
const userModel=require("./models/user");
const vehicleModel=require("./models/vehicle");
const adminModel=require("./models/admin");
const trafficRouter=require("./routes/trafficRouter");
const trafficModel=require("./models/traffic");
const noticeModel=require("./models/notice");


app.set("view engine","ejs");
app.use(express.urlencoded({extended:true}));
app.use(express.json());
app.use(express.static(path.join(__dirname,"public")));
app.use(cookieParser());

app.use("/user",userRouter);
app.use("/admin",adminRouter);
app.use("/traffic",trafficRouter);

app.get("/",(req,res)=>{
    
    res.render("index");
    
})

app.listen(3000);