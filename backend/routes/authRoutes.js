import {Router} from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import {protect} from "../middleware/auth.js";
const router=Router();
router.post("/register",async(req,res,next)=>{
 try{
  const {name,email,password}=req.body;
  if(!name||!email||!password) return res.status(400).json({message:"All fields are required"});
  if(password.length<6) return res.status(400).json({message:"Password must be at least 6 characters"});
  if(await User.findOne({email})) return res.status(409).json({message:"Email already exists"});
  const user=await User.create({name,email,password:await bcrypt.hash(password,10)});
  res.status(201).json({message:"Registered",user:{id:user._id,name:user.name,email:user.email,role:user.role}});
 }catch(e){next(e);}
});
router.post("/login",async(req,res,next)=>{
 try{
  const {email,password}=req.body; const user=await User.findOne({email});
  if(!user||!await bcrypt.compare(password||"",user.password)) return res.status(401).json({message:"Invalid email or password"});
  const token=jwt.sign({id:user._id,role:user.role},process.env.JWT_SECRET,{expiresIn:"1d"});
  res.json({token,user:{id:user._id,name:user.name,email:user.email,role:user.role}});
 }catch(e){next(e);}
});
router.get("/me",protect,(req,res)=>res.json({user:req.user}));
export default router;