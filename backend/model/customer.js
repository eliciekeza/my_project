const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
    customerName:String,
    email:String,
    password:String,
});
module.exports=mongoose.model('Customer',customerSchema)