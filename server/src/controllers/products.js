import {validationResult} from 'express-validator';
import Product from '../models/Product.js';
const sorts={newest:{createdAt:-1},popular:{clicks:-1},priceAsc:{price:1},priceDesc:{price:-1},title:{title:1},price_asc:{price:1},price_desc:{price:-1}};
export async function list(req,res,next){
 try{
  const {q,search,category,featured,sort='newest'}=req.query;
  const page=Math.max(1,Number(req.query.page)||1),limit=Math.min(60,Math.max(1,Number(req.query.limit)||24));
  const filter={isActive:true};if(category)filter.category=category;if(featured==='true')filter.featured=true;
  const term=String(q||search||'').trim();if(term)filter.$text={$search:term};
  if(req.query.minPrice||req.query.maxPrice)filter.price={...(req.query.minPrice?{$gte:Math.max(0,Number(req.query.minPrice))}:{}),...(req.query.maxPrice?{$lte:Math.max(0,Number(req.query.maxPrice))}:{})};
  const [items,total]=await Promise.all([Product.find(filter).populate('category','name slug').sort(sorts[sort]||sorts.newest).skip((page-1)*limit).limit(limit),Product.countDocuments(filter)]);
  res.json({items,total,page,pages:Math.ceil(total/limit),success:true,data:items,pagination:{page,limit,total,pages:Math.ceil(total/limit)}});
 }catch(e){next(e);}
}
export async function get(req,res,next){
 try{const p=await Product.findOne({_id:req.params.id,isActive:true}).populate('category','name slug');if(!p)return res.status(404).json({message:'Product not found'});res.json({product:p,success:true,data:p});}catch(e){next(e);}
}
export async function create(req,res,next){
 try{const v=validationResult(req);if(!v.isEmpty())return res.status(400).json({message:v.array()[0].msg});const p=await Product.create(req.body);res.status(201).json({product:p,success:true,data:p});}catch(e){next(e);}
}
export async function update(req,res,next){
 try{const v=validationResult(req);if(!v.isEmpty())return res.status(400).json({message:v.array()[0].msg});const p=await Product.findByIdAndUpdate(req.params.id,{$set:req.body},{new:true,runValidators:true});if(!p)return res.status(404).json({message:'Product not found'});res.json({product:p,success:true,data:p});}catch(e){next(e);}
}
export async function remove(req,res,next){
 try{const p=await Product.findByIdAndUpdate(req.params.id,{isActive:false},{new:true});if(!p)return res.status(404).json({message:'Product not found'});res.json({message:'Product archived',success:true,data:p});}catch(e){next(e);}
}
