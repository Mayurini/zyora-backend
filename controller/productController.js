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


export function saveProduct(req, res) {

  if (!isAdmin(req)) {
    return res.status(403).json({
      message: "You are not authorized to add products"
    });
  }

  console.log("Received product:", req.body);

  const product = new Product(req.body);

  product
    .save()
    .then(() => {
      res.status(201).json({
        message: "Product added successfully"
      });
    })
    .catch((err) => {
      console.error("MONGODB SAVE ERROR:", err);

      res.status(500).json({
        message: "Failed to add product",
        error: err.message
      });
    });
}


    {/*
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

            //serverside error=>st atus code= 500
        })}
}
*/}



export async function deleteProduct(req, res) {
  if (!isAdmin(req)) {
    return res.status(403).json({
      message: "You are not authorized to delete a product"
    });
  }

  try {
    const result = await Product.deleteOne({
      productId: req.params.productId
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({
        message: "Product not found"
      });
    }

    return res.json({
      message: "Product Deleted successfully!!"
    });

  } catch (err) {
    return res.status(500).json({
      message: "Failed to delete a product",
      error: err.message
    });
  }
}



export async function updateProduct(req,res){
    if(!isAdmin(req)){
        res.status(403).json({
            message:"You are not authorized to update a product"
        })
        return
    } 

    const productId=req.params.productId
    //update krnn one product id eka
    const updatingData=req.body
//update krgnn one tik req eke body eke dala ewanwa

try{
    await Product.updateOne(
        {productId:productId},
        updatingData
    )

    res.json(
        {
            message:"Product updated successfully.."
        }
    )

}catch(err){
    res.status(500).json({
        message : "Internal Server Error",
        error : err
    })
}
}


export async function getProductById(req,res){
    const productId=req.params.productId

    try{
        const product=await Product.findOne(
            {productId:productId}
        )

        if(product==null){
            res.status(404).json({
                message:"Product not found"
            })
            return
        }
        if(product.isAvailable){
            res.json(product)
        }else{
            if(!isAdmin(req)){
                res.status(404).json({
                message:"Product not found"
            })
            return
            }else{
                
                    res.json(product)
            
            }
        }
        

    }catch(err){
        res.status(500).json({
            message:"Internal server error",
            error:err
        })
    }

}


export async function searchProduct(req, res) {
const searchQuery = req.params.searchQuery || "";
  try {
    // regex special characters escape karanna (user input safe wenna)
    const safeQuery = searchQuery.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const products = await Product.find({
      isAvailable: true, // customers ta available ewa witharak
      $or: [
        { name: { $regex: safeQuery, $options: "i" } },
        { altNames: { $elemMatch: { $regex: safeQuery, $options: "i" } } },
        { description: { $regex: safeQuery, $options: "i" } },
      ],
    });
    res.json(products);
  } catch (error) {
    res.status(500).json({
      message: "Internal Server Error",
      error: error.message,
    });
  }
}