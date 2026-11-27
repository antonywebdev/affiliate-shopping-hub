import mongoose from 'mongoose';
const schema=new mongoose.Schema({
 title:{type:String,required:true,trim:true,maxlength:160},
 description:{type:String,default:'',maxlength:3000},
 sku:{type:String,trim:true,sparse:true,unique:true},
 imageUrl:{type:String,default:''},images:[String],
 affiliateUrl:{type:String,required:true,trim:true},
 price:{type:Number,min:0,default:null},originalPrice:{type:Number,min:0,default:null},
 currency:{type:String,default:'INR',uppercase:true,maxlength:5},
 category:{type:mongoose.Schema.Types.ObjectId,ref:'Category',required:true},
 brand:{type:String,default:'',trim:true},tags:[{type:String,trim:true}],
 featured:{type:Boolean,default:false},isActive:{type:Boolean,default:true},
 clicks:{type:Number,default:0,min:0},
 seoTitle:{type:String,maxlength:65,default:''},seoDescription:{type:String,maxlength:160,default:''}
},{timestamps:true});
schema.index({title:'text',description:'text',brand:'text',tags:'text'});
schema.index({category:1,featured:1,isActive:1});
export default mongoose.model('Product',schema);
