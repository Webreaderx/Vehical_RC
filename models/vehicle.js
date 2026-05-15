const mongoose=require('mongoose');


const vehicleSchema=mongoose.Schema({
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"user"
    },
    NAddress:String,
    VNo:String,
    name:String,
    Address:String,
    date:String,
    VType:String,
    VManu:String,
    Vmodel:String,
    HP:String,
    Ono:Number,
    status:{
        type:Number,
        default:0
    },
     notice:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:"notice"
    }]

    


    
});
module.exports=mongoose.model('vehicle',vehicleSchema);