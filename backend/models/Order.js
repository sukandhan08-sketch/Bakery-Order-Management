import mongoose from "mongoose";
const schema = new mongoose.Schema({
 customer:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true},
 items:[{product:{type:mongoose.Schema.Types.ObjectId,ref:"Product",required:true},name:String,price:Number,quantity:{type:Number,min:1,required:true}}],
 totalAmount:{type:Number,required:true}, address:{type:String,required:true},
 status:{type:String,enum:["Pending","Confirmed","Preparing","Delivered","Cancelled"],default:"Pending"}
},{timestamps:true});
export default mongoose.model("Order",schema);