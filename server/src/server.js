import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import routes from './routes/index.js';
import User from './models/User.js';
import {notFound,errorHandler} from './middleware/errors.js';
const app=express();
app.use(helmet());
app.use(cors({origin:(process.env.CLIENT_URL||'http://localhost:5173').split(',').map(x=>x.trim()),credentials:true}));
app.use(express.json({limit:'1mb'}));
app.use(morgan(process.env.NODE_ENV==='production'?'combined':'dev'));
app.use('/api',rateLimit({windowMs:15*60*1000,limit:300}));
app.get('/api/health',(_req,res)=>res.json({success:true,status:'ok',message:'Affiliate Shopping Hub API running'}));
app.use('/api',routes);app.use(notFound);app.use(errorHandler);
async function bootstrapAdmin(){
 if(!process.env.ADMIN_EMAIL||!process.env.ADMIN_PASSWORD)return;
 const email=process.env.ADMIN_EMAIL.trim().toLowerCase();
 const exists=await User.findOne({email});
 if(!exists){const password=await bcrypt.hash(process.env.ADMIN_PASSWORD,12);await User.create({name:'Store Admin',email,password,role:'admin'});console.log(`Initial admin account created: ${email}`);}
 else if(exists.role!=='admin')console.warn('ADMIN_EMAIL exists as a customer; promote manually if intended.');
}
const port=process.env.PORT||5000;
if(process.env.NODE_ENV!=='test'){
 mongoose.connect(process.env.MONGODB_URI||'mongodb://127.0.0.1:27017/affiliate_hub')
  .then(bootstrapAdmin).then(()=>app.listen(port,()=>console.log(`API listening on ${port}`)))
  .catch(e=>{console.error('Startup failed:',e);process.exit(1);});
}
export default app;
