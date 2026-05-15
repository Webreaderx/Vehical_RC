const express=require('express');
const router=express.Router();
const bcrypt = require('bcrypt');
const jwt = require("jsonwebtoken");
const cookieParser = require('cookie-parser');
const userModel=require("../models/user");
const adminModel=require("../models/admin");
const vehicleModel=require("../models/vehicle");
const trafficModel=require("../models/traffic");
const { route } = require('./userRouter');
const noticeModel=require("../models/notice");

router.use(express.urlencoded({extended:true}));

router.get("/",(req,res)=>{
    res.send("Helllo");
})

router.get("/home",isLoggedIn ,async (req,res)=>{
    let traffic=await trafficModel.findOne({email:req.user.email});
    res.render("tr_home",{traffic});
})
router.get("/logout",(req,res)=>{
    res.cookie('token',"");
    res.redirect("/");
})

router.get("/login",(re,res)=>{
    res.render("tr_login");
})
router.get("/create_ac",(req,res)=>{
    res.render("tr_createac");
})
router.get("/search",isLoggedIn,async (req,res)=>{
    let traffic = await trafficModel.findOne({email:req.user.email});
    res.render("tr_generate",{traffic});
});

router.post("/cnotice",isLoggedIn,async (req,res)=>{
    let traffic = await trafficModel.findOne({email:req.user.email});
    let vehicle= await vehicleModel.findOne({VNo:req.body.vnum}).populate('user').populate('notice');
    res.render("tr_cnotice",{vehicle,traffic});

    
});

router.post("/gnotice/:VN",isLoggedIn,async(req,res)=>{
     let traffic = await trafficModel.findOne({email:req.user.email});
     let vehicle = await vehicleModel.findOne({VNo:req.params.VN}); 
     let notice=await noticeModel.create({
        note:req.body.not
     });
     vehicle.notice.push(notice._id);
     await vehicle.save();
     res.redirect(`/traffic/cnotice/${req.params.VN}`);
});

router.get("/cnotice/:VN",isLoggedIn,async (req,res)=>{
    let traffic = await trafficModel.findOne({email:req.user.email});
    let vehicle= await vehicleModel.findOne({VNo:req.params.VN}).populate('user').populate('notice');
    res.render("tr_cnotice",{vehicle,traffic});
});

router.post("/create", async (req,res)=>{
    
    let {name,email,address,password}=req.body;
    email=email.toLowerCase();
    name=name.toUpperCase();

    let traffic=await trafficModel.findOne({email});
    if(traffic) return res.send("User Already exist");

    bcrypt.genSalt(10,(err,salt)=>{
        bcrypt.hash(password,salt,async (err,hash)=>{
            let traffic=await trafficModel.create({
                name,
                email,
                address,
                password:hash
            });

            let token=jwt.sign({email:email,userid:traffic._id},"shhhhh");
            res.cookie("token",token);
             res.redirect("/traffic/home");
        })
    })
    
});

router.post("/login",async (req,res)=>{
    let {email,password}=req.body;
    email=email.toLowerCase();

    let traffic=await trafficModel.findOne({email});
    if(!traffic) return res.redirect("/traffic/login");
    bcrypt.compare(password,traffic.password,(err,result)=>{
        if(result){
            let token=jwt.sign({email:email,userid:traffic._id},"shhhhh");
            res.cookie("token",token);
            res.redirect("/traffic/home");
        }
        else{
            res.redirect("/traffic/login");
        }
    })

})

function isLoggedIn(req,res,next){
    if(req.cookies.token==="") res.redirect("/traffic/login");
    else{
        let data=jwt.verify(req.cookies.token,"shhhhh");
        req.user=data;
        next();
    }
}






module.exports=router;