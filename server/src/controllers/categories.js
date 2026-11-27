import Category from '../models/Category.js';
import Product from '../models/Product.js';
import {validationResult} from 'express-validator';
export async function list(_req,res,next){try{res.json(await Category.find({isActive:true}).sort({name:1}));}catch(e){next(e);}}
export async function create(req,res,next){
 try{const v=validationResult(req);if(!v.isEmpty())return res.status(400).json({message:v.array()[0].msg});const name=req.body.name.trim();const slug=name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');const c=await Category.create({name,slug,description:req.body.description||'',image:req.body.image||''});res.status(201).json(c);}catch(e){next(e);}
}
export async function update(req,res,next){
 try{const data={...req.body};if(data.name)data.slug=data.name.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');const c=await Category.findByIdAndUpdate(req.params.id,{$set:data},{new:true,runValidators:true});if(!c)return res.status(404).json({message:'Category not found'});res.json(c);}catch(e){next(e);}
}
export async function remove(req,res,next){
 try{if(await Product.exists({category:req.params.id,isActive:true}))return res.status(409).json({message:'Move or archive products in this category first'});const c=await Category.findByIdAndUpdate(req.params.id,{isActive:false},{new:true});if(!c)return res.status(404).json({message:'Category not found'});res.json({message:'Category archived'});}catch(e){next(e);}
}
