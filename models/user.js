const mongoose=require('mongoose');

mongoose.connect("mongodb://127.0.0.1:27017/Transport");
const userSchema=mongoose.Schema({
    name:String,
    email:String,
    password:String,
    address:String,
    vehicle:[{
        type:mongoose.Schema.Types.ObjectId,
        ref:"vehicle"
    }]
   
});
module.exports=mongoose.model('user',userSchema);