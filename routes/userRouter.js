import express from "express";
import { createUser, getUser, loginUser, loginWithGoogle, resetPassword, sendOTP } from "../controller/userController.js";
import {
  getAllUsersForAdmin,
  toggleUserBlock,
} from "../controller/userController.js";


const userRouter=express.Router();
userRouter.post("/",createUser)         //localhost:5000:users/
userRouter.post("/login" ,loginUser)    //localhost:5000/users/login            index.js eke thama /user kiyana eka thinne
userRouter.post("/login/google" ,loginWithGoogle) 
userRouter.post("/send-OTP" ,sendOTP)   
userRouter.post("/reset-password",resetPassword)
userRouter.get("/me",getUser)
userRouter.get("/", getAllUsersForAdmin);

userRouter.patch("/:userId/block", toggleUserBlock);
export default userRouter