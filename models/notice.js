const mongoose=require('mongoose');


const noticeSchema=mongoose.Schema({
    note:String
    
    
});
module.exports=mongoose.model('notice',noticeSchema);