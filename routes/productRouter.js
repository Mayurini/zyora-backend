import express from "express";
import { deleteProduct, getProductById, getProducts, saveProduct, searchProduct, updateProduct } from "../controller/productController.js";

const productRouter=express.Router();

productRouter.get("/",getProducts);

productRouter.post("/",saveProduct);

productRouter.delete("/:productId",deleteProduct);
//ela iren passe : dala nisa url eke value ekak ewann one
//productRouter.delete("/",deleteProduct);

productRouter.put("/:productId",updateProduct)
productRouter.get("/search/:query",searchProduct);

productRouter.get("/:productId",getProductById)

 
export default productRouter