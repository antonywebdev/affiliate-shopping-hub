import jwt from 'jsonwebtoken';
import User from '../models/User.js';
export async function auth(req,res,next){
 try{
  const h=req.headers.authorization||'';
  if(!h.startsWith('Bearer '))return res.status(401).json({message:'Authentication required'});
  const payload=jwt.verify(h.slice(7),process.env.JWT_SECRET);
  const user=await User.findById(payload.id);
  if(!user||!user.isActive)return res.status(401).json({message:'Account unavailable'});
  req.user=user;next();
 }catch{return res.status(401).json({message:'Invalid or expired token'});}
}
export function admin(req,res,next){
 if(req.user?.role==='admin')return next();
 return res.status(403).json({message:'Admin access required'});
}
