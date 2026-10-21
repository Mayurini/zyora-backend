import Product from "../models/product.js";
import { isAdmin } from "./userController.js";


/*
export function getProducts (req,res){
    Product.find().
    then(
        
            (data)=>{
                res.json(data)
            })
}
            */

export async function getProducts (req,res){
   try{
    const products = await Product.find()
    res.json(products)
   }catch(err){
    res.json({
    message:"Failed To get products",
    error:err
    
})
   }
}

export function saveProduct(req,res){

    if(!isAdmin(req)){
        res.status(403).json({
            message:"You are not authorized to add products"
        })
        return
    }

    console.log(req.body)
    const product=new Product(
        req.body
    );

    product
    .save()
    .then(
        ()=>{
          res.json({
            message:"Product added successfully"
          });  
        })
        .catch(
            ()=>{
                res.json({
                    message:"Failed to addproduct"
                })
            }
        )
}

export function deleteProduct(req,res){
    
}