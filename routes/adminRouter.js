const express=require('express');
const router=express.Router();
const bcrypt = require('bcrypt');
const jwt = require("jsonwebtoken");
const cookieParser = require('cookie-parser');
const userModel=require("../models/user");
const adminModel=require("../models/admin");
const vehicleModel=require("../models/vehicle");
const { route } = require('./userRouter');


router.use(express.urlencoded({extended:true}));

router.get("/",(req,res)=>{
    res.send("I am Admin");
});

router.get("/login",(req,res)=>{
    res.render("ad_login");
});

router.get("/create_ac",(req,res)=>{
    res.render("ad_createac");
})
router.get("/home",isLoggedIn,async (req,res)=>{
    let admin=await adminModel.findOne({email:req.user.email});
    res.render("ad_home",{admin});
})
router.get("/search",isLoggedIn,async (req,res)=>{
    let admin=await adminModel.findOne({email:req.user.email});
    let vehicle=0;
    
    res.render("ad_search",{admin,vehicle});
})

router.get("/ad_approve",isLoggedIn,async (req,res)=>{
    let vehicle=await vehicleModel.find({status:0});
    let admin=await adminModel.findOne({email:req.user.email});
    res.render("ad_approve",{admin,vehicle});
})

router.get("/ad_master/:vno",isLoggedIn,async (req,res)=>{
    let admin=await adminModel.findOne({email:req.user.email});
    let vno=req.params.vno;
    vno=vno.toUpperCase();
    
    let vehicle=await vehicleModel.findOne({VNo:vno}).populate('user');
    
    res.render("ad_master",{admin,vehicle});
})
router.get("/pass/:vno",isLoggedIn,async (req,res)=>{
    let vno=req.params.vno;
    vno=vno.toUpperCase();
    let vehicle=await vehicleModel.findOne({VNo:vno});
    vehicle.status=1;
    await vehicle.save();
    res.redirect("/admin/ad_approve");

});
router.get("/fail/:vno",isLoggedIn,async (req,res)=>{
    let vno=req.params.vno;
    vno=vno.toUpperCase();
    let vehicle=await vehicleModel.findOne({VNo:vno});
    vehicle.status=2;
    await vehicle.save();
    res.redirect("/admin/ad_approve");

});
router.post("/search_vh",isLoggedIn,async (req,res)=>{
     let admin=await adminModel.findOne({email:req.user.email});
    let vno=req.body.vno;
    vno=vno.toUpperCase();
    
    let vehicle=await vehicleModel.findOne({VNo:vno}).populate('user');
    
    res.render("ad_search",{admin,vehicle});
})

router.post("/create", async (req,res)=>{
    let {name,email,address,password}=req.body;
    email=email.toLowerCase();
    name=name.toUpperCase();

    let admin=await adminModel.findOne({email});
    if(admin)  return res.status(500).send("Already registered");

    bcrypt.genSalt(10,(err,salt)=>{
        bcrypt.hash(password,salt,async (err,hash)=>{
            let admin=await adminModel.create({
                name,
                email,
                address,
                password:hash
            });
            let token=jwt.sign({email:email,userid:admin._id},"shhhhh");
            res.cookie("token",token);
            res.redirect("/admin/home");
        })
    })
});
router.post("/login",async (req,res)=>{
    let {email,password}=req.body;
    email=email.toLowerCase();

    let admin=await adminModel.findOne({email});
    if(!admin){
        return res.redirect("/admin/login");
    } 

    bcrypt.compare(password,admin.password,(err,result)=>{
        if(result){
            let token=jwt.sign({email:email,userid:admin._id},"shhhhh");
            res.cookie("token",token);
            res.redirect("/admin/home");
        }
        else{
            res.redirect("/admin/login");
        }
    })
})

function isLoggedIn(req,res,next){
    if(req.cookies.token==="") res.redirect("/admin/login");
    else{
        let data=jwt.verify(req.cookies.token,"shhhhh");
        req.user=data;
        next();
    }
}
router.get("/logout",(req,res)=>{
    res.cookie("token","");
    res.redirect("/");
});


module.exports=router;
