const express=require('express');
const router=express.Router();
const bcrypt = require('bcrypt');
const jwt = require("jsonwebtoken");
const cookieParser = require('cookie-parser');
const userModel=require("../models/user");
const vehicleModel=require("../models/vehicle");

router.use(express.urlencoded({extended:true}));

router.get("/",(req,res)=>{
    res.send("I am Student");
});

router.get("/login",(req,res)=>{
    
    res.render("us_login");
});
router.post("/login",async (req,res)=>{
    let {email,password}=req.body;
    email=email.toLowerCase();
    let user= await userModel.findOne({email});
    if(!user) return res.send("User not found");
    bcrypt.compare(password,user.password,(err,result)=>{
        if(result){
              let token=jwt.sign({email:email,usrerid:user._id},"shhhh");
            res.cookie("token",token);
            
            
            res.redirect("/user/user_home");
        }
        else{
            res.redirect("/user/login");
        }
    })
})
router.get("/create_ac",(req,res)=>{
    res.render("us_createac");
});
router.get("/user_home",isLoggedIn ,async (req,res)=>{
    let user=await userModel.findOne({email:req.user.email});
    let vehicle= await vehicleModel.find({user,status:1});
    res.render("us_user",{user,vehicle});
})

router.post("/create",async (req,res)=>{
    let {name,password,address,email}=req.body;
    

    email=email.toLowerCase();
    name=name.toUpperCase();
    let user=await userModel.findOne({email});
    if(user) return res.status(500).send("User already registered");

    bcrypt.genSalt(10,(err,salt)=>{
        bcrypt.hash(password,salt,async (err,hash)=>{
            let user=await userModel.create({
                name,
                email,
                address,
                password:hash
            });
            let token=jwt.sign({email:email,usrerid:user._id},"shhhh");
            res.cookie("token",token);
            
            
            res.redirect("/user/user_home");
        });
    });
    
    
    


});
router.get("/us_Rc",isLoggedIn,async (req,res)=>{
    let user=await userModel.findOne({email:req.user.email}).populate('vehicle');
    res.render("us_Rc",{user});
});
router.get("/logout",(req,res)=>{
    res.cookie("token","");
    res.redirect("/");
});
router.get("/apply_Rc",isLoggedIn,async (req,res)=>{
    let user=await userModel.findOne({email:req.user.email});
    res.render("us_addvehical",{user});
});
//   user:{
//         type:mongoose.Schema.Types.ObjectId,
//         ref:"user"
//     },
//     NAddress:String,
//     VNo:String,
//     name:String,
//     Address:String,
//     date:String,
//     VType:String,
//     VManu:String,
//     Vmodel:String,
//     HP:String,
//     Ono:Number,

router.post("/apply_Rc",isLoggedIn,async (req,res)=>{
    let user=await userModel.findOne({email:req.user.email});
    let {NAddress,VNo,name,Address,date,VType,VManu,Vmodel,HP,Ono}=req.body;
    VNo=VNo.toUpperCase();
    let vehicle=await vehicleModel.findOne({VNo});
    if(vehicle) return res.status(500).send("Vehicle Already Registered");
    else{
        let vehicle=await vehicleModel.create({
            user:user._id,
            NAddress,
            VNo,
            name,
            Address,
            date,
            VType,
            VManu,
            Vmodel,
            HP,
            Ono
        });
        user.vehicle.push(vehicle._id);
        await user.save();
        res.redirect("/user/us_Rc");

    }

});
function isLoggedIn(req,res,next){
    if(req.cookies.token==="") res.redirect("/login");
    else{
        let data=jwt.verify(req.cookies.token,"shhhh");
        req.user=data;
        next();
    }
}

module.exports=router;
