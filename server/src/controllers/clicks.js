import crypto from 'node:crypto';
import Product from '../models/Product.js';
import Click from '../models/Click.js';
export async function track(req,res,next){
 try{
  const p=await Product.findOneAndUpdate({_id:req.params.productId,isActive:true},{$inc:{clicks:1}},{new:true});
  if(!p)return res.status(404).json({message:'Product not found'});
  const ip=(req.ip||'').split(',')[0];
  const ipHash=ip?crypto.createHash('sha256').update(`${ip}${process.env.IP_HASH_SALT||process.env.JWT_SECRET}`).digest('hex'):'';
  await Click.create({product:p._id,referrer:String(req.get('referer')||'').slice(0,500),userAgent:String(req.get('user-agent')||'').slice(0,500),ipHash});
  res.json({url:p.affiliateUrl,success:true,data:{url:p.affiliateUrl}});
 }catch(e){next(e);}
}
