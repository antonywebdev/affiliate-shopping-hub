import User from '../models/User.js';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Click from '../models/Click.js';
export async function dashboard(_req,res,next){
 try{
  const [customers,products,categories,totalClicks,topProducts,recent]=await Promise.all([
   User.countDocuments({role:'customer'}),Product.countDocuments({isActive:true}),Category.countDocuments({isActive:true}),Click.countDocuments(),
   Click.aggregate([{$group:{_id:'$product',clicks:{$sum:1}}},{$sort:{clicks:-1}},{$limit:10},{$lookup:{from:'products',localField:'_id',foreignField:'_id',as:'product'}},{$unwind:'$product'},{$project:{title:'$product.title',clicks:1}}]),
   Click.find().sort({createdAt:-1}).limit(15).populate('product','title')
  ]);
  const data={customers,products,categories,totalClicks,topProducts,recent};res.json({success:true,data,...data});
 }catch(e){next(e);}
}
export async function customers(_req,res,next){
 try{const rows=await User.find({role:'customer'}).select('-password').sort({createdAt:-1}).limit(300);res.json({success:true,data:rows});}catch(e){next(e);}
}
