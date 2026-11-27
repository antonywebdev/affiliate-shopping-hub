import { Router } from 'express';
import crypto from 'node:crypto';
import Product from '../models/Product.js';
import Click from '../models/Click.js';
import { requireAdmin } from '../middleware/auth.js';
const router=Router();
router.post('/:productId',async(req,res,next)=>{try{
 const p=await Product.findOneAndUpdate({_id:req.params.productId,active:true},{$inc:{clicks:1}},{new:true});
 if(!p)return res.status(404).json({message:'Product not found'});
 const ip=(req.ip||'').split(',')[0];
 const ipHash=ip?crypto.createHash('sha256').update(ip+(process.env.JWT_SECRET||'')).digest('hex'):'';
 await Click.create({product:p._id,referrer:String(req.get('referer')||'').slice(0,500),userAgent:String(req.get('user-agent')||'').slice(0,500),ipHash});
 res.json({url:p.affiliateUrl});
}catch(e){next(e);}});
router.get('/admin/stats',requireAdmin,async(_req,res,next)=>{try{
 const [totalClicks,topProducts,recent]=await Promise.all([
  Click.countDocuments(),
  Click.aggregate([{$group:{_id:'$product',clicks:{$sum:1}}},{$sort:{clicks:-1}},{$limit:10},{$lookup:{from:'products',localField:'_id',foreignField:'_id',as:'product'}},{$unwind:'$product'},{$project:{title:'$product.title',clicks:1}}]),
  Click.find().sort({createdAt:-1}).limit(12).populate('product','title')
 ]);
 res.json({totalClicks,topProducts,recent});
}catch(e){next(e);}});
export default router;
