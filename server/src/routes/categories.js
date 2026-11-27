import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { requireAdmin } from '../middleware/auth.js';
const router = Router();
router.get('/', async (_req, res, next) => { try { res.json(await Category.find({ active: true }).sort('name')); } catch(e){next(e);} });
router.post('/', requireAdmin, [body('name').trim().isLength({min:2,max:60})], async (req,res,next) => {
  try { const errors=validationResult(req); if(!errors.isEmpty()) return res.status(400).json({errors:errors.array()});
    const slug=req.body.name.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
    res.status(201).json(await Category.create({name:req.body.name,slug,description:req.body.description||''}));
  } catch(e){next(e);}
});
router.patch('/:id', requireAdmin, async(req,res,next)=>{try{const c=await Category.findByIdAndUpdate(req.params.id,{$set:req.body},{new:true,runValidators:true}); if(!c)return res.status(404).json({message:'Category not found'});res.json(c);}catch(e){next(e);}});
router.delete('/:id', requireAdmin, async(req,res,next)=>{try{if(await Product.exists({category:req.params.id}))return res.status(409).json({message:'Move or delete products in this category first'});await Category.findByIdAndDelete(req.params.id);res.json({message:'Category deleted'});}catch(e){next(e);}});
export default router;
