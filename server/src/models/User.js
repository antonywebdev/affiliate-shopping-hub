import mongoose from 'mongoose';
const addressSchema = new mongoose.Schema({label:String,line1:String,line2:String,city:String,state:String,pincode:String,country:{type:String,default:'India'},isDefault:Boolean},{_id:false});
const schema = new mongoose.Schema({
 name:{type:String,trim:true,default:'Store Admin',maxlength:100},
 email:{type:String,required:true,unique:true,lowercase:true,trim:true},
 mobile:{type:String,trim:true,maxlength:20},
 password:{type:String,required:true,select:false},
 role:{type:String,enum:['customer','admin'],default:'customer'},
 isActive:{type:Boolean,default:true},addresses:[addressSchema]
},{timestamps:true});
export default mongoose.model('User',schema);
