import {Router} from "express";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import {protect,adminOnly} from "../middleware/auth.js";
const router=Router();
router.post("/",protect,async(req,res,next)=>{
 try{
  const {items,address}=req.body;
  if(!Array.isArray(items)||!items.length||!address)return res.status(400).json({message:"Items and address required"});
  const saved=[];
  for(const item of items){
   const p=await Product.findById(item.productId),q=Number(item.quantity);
   if(!p||!p.available||!Number.isInteger(q)||q<1||p.stock<q)return res.status(400).json({message:"Invalid product or insufficient stock"});
   saved.push({product:p._id,name:p.name,price:p.price,quantity:q});
  }
  const totalAmount=saved.reduce((s,x)=>s+x.price*x.quantity,0);
  const order=await Order.create({customer:req.user._id,items:saved,totalAmount,address});
  for(const x of saved)await Product.findByIdAndUpdate(x.product,{$inc:{stock:-x.quantity}});
  res.status(201).json(order);
 }catch(e){next(e);}
});
router.get("/my",protect,async(req,res,next)=>{try{res.json(await Order.find({customer:req.user._id}).sort({createdAt:-1}));}catch(e){next(e);}});
router.get("/",protect,adminOnly,async(req,res,next)=>{try{res.json(await Order.find().populate("customer","name email").sort({createdAt:-1}));}catch(e){next(e);}});
router.put("/:id",protect,adminOnly,async(req,res,next)=>{try{const allowed=["Pending","Confirmed","Preparing","Delivered","Cancelled"];if(!allowed.includes(req.body.status))return res.status(400).json({message:"Invalid status"});const o=await Order.findByIdAndUpdate(req.params.id,{status:req.body.status},{new:true});if(!o)return res.status(404).json({message:"Order not found"});res.json(o);}catch(e){next(e);}});
router.delete("/:id",protect,async(req,res,next)=>{try{const o=await Order.findById(req.params.id);if(!o)return res.status(404).json({message:"Order not found"});if(req.user.role!=="admin"&&String(o.customer)!==String(req.user._id))return res.status(403).json({message:"Not your order"});if(o.status!=="Pending")return res.status(400).json({message:"Only pending orders can be cancelled"});o.status="Cancelled";await o.save();res.json({message:"Order cancelled"});}catch(e){next(e);}});
export default router;