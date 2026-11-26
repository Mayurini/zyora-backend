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



//hama ekama hama kenatama penna be.adminta okkoma penna oone.n
export async function getProducts (req,res){
   try{
    if(isAdmin(req)){
        const products= await Product.find()
        res.json(products)
    }else{
        const producs=await Product.find({isAvailable:true})
        res.json(producs)
    }
    
   }catch(err){
    res.json({
    message:"Failed To get products",
    error:err
    
})
   }
}

export function  saveProduct(req,res){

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


    
    export async  function deleteProduct(req,res){
    
    if(!isAdmin(req)){
        res.status(403).json({
            message:"You are not authorized to delete a product"
        })
        return

    }
    try{
       // await Product.deleteOne({productId:req.body.productId})
//me uda eka kerunoth thama pahalata enne..
//product eka delete karanna kiyala json eke danawa nm uda function eka ehema danne uda widiyata..ehema neththan danne pahala widiyata
await Product.deleteOne({productId:req.params.productId})
        res.json({
            message:"Product Deleted successfully!!"
        })
    }catch(err)
    { res.status(500).json({
            message:"Failed to delete a product",
            error:err

            //serverside error=>status code= 500
        })}
}
    


export function updateProduct(req,res){
    if(!isAdmin){
        res.status(403).json({
            message:"You are not authorized to update a product"
        })
        return
    } 

    const productId=req.params.productId
    const updatingData=req.body
}//update krgnn one tik req eke bofy eke dala ewanwa