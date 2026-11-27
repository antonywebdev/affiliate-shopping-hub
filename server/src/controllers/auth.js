import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import {validationResult} from 'express-validator';
import User from '../models/User.js';
const tokenFor=u=>jwt.sign({id:u._id.toString(),role:u.role},process.env.JWT_SECRET,{expiresIn:process.env.JWT_EXPIRES_IN||'1d'});
export async function register(req,res,next){
 try{
  const errors=validationResult(req);if(!errors.isEmpty())return res.status(400).json({message:errors.array()[0].msg});
  const {name,email,password,mobile}=req.body;const normalized=email.trim().toLowerCase();
  if(await User.exists({email:normalized}))return res.status(409).json({message:'Email already registered'});
  const user=await User.create({name:name.trim(),email:normalized,mobile,password:await bcrypt.hash(password,12),role:'customer'});
  res.status(201).json({message:'Account created',user:{id:user._id,name:user.name,email:user.email,role:user.role},token:tokenFor(user)});
 }catch(e){next(e);}
}
export async function login(req,res,next){
 try{
  const errors=validationResult(req);if(!errors.isEmpty())return res.status(400).json({message:errors.array()[0].msg});
  const user=await User.findOne({email:req.body.email.trim().toLowerCase()}).select('+password');
  if(!user||!user.isActive||!(await bcrypt.compare(req.body.password,user.password)))return res.status(401).json({message:'Invalid email or password'});
  res.json({token:tokenFor(user),email:user.email,user:{id:user._id,name:user.name,email:user.email,role:user.role}});
 }catch(e){next(e);}
}
export function me(req,res){res.json({user:{id:req.user._id,name:req.user.name,email:req.user.email,role:req.user.role,mobile:req.user.mobile}});}
