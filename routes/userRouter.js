import express from "express";
import { createUser, loginUser } from "../controller/userController.js";

const userRouter=express.Router();
userRouter.post("/",createUser)         //localhost:5000:users/
userRouter.post("/login" ,loginUser)    //localhost:5000/users/login            index.js eke thama /user kiyana eka thinne

export default userRouter