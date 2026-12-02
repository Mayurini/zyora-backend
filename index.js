import express from 'express';
import bodyParser from 'body-parser';
import mongoose from 'mongoose';
import productRouter from './routes/productRouter.js';
import orderRouter from './routes/orderRouter.js';
import userRouter from './routes/userRouter.js'; 
import reviewRouter from "./routes/reviewRouter.js";
import jwt from "jsonwebtoken";
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();

const app=express(); 
app.use(cors())
 app.use (bodyParser.json());//body parser kiyanne middleware ekaki

 //me middle ware eka api hadanne. 
 //request eka gelapena ilaga kenata yawanna next func ek use krnwa 
app.use((req, res, next) => {
    const tokenString = req.header("Authorization");
    //authentication wala bearer token athule dala ewapu token eka print karagatta

    if (tokenString != null) {
        const token = tokenString.replace("Bearer ", "");//token eka empty neththan token eke brearer(space)  eka ain karanna
        console.log(token)

        //dn api token eka kiyawala userge wistara gannawa
        //dewal 3k pass kranawa.token eka,password eka,me wade krata passe karann ona func eka
        jwt.verify(token,process.env.JWT_KEY,
             (err, decoded) => {
            if (err) {
                console.log("Invalid token");

                return res.status(403).json({
                    message: "Invalid token"
                });
            }

            console.log(decoded);
            req.user = decoded;

            next();
        });
    } else {
        //token ekk neththn ynna denna
        next();
    }
        
});

        
//process.env.MONGODB_URL=mongodb+srv://admin:Mayurini%40607@cluster0.ui2fv7q.mongodb.net/?appName=Cluster0
mongoose.connect(process.env.MONGODB_URL)//methana .net/mydb? kiyl dunnoth mydb kiyala ekk hadagena thamaisave wenne.neththan test kiyla ekak auto hadagena save wenawa
    .then(() => {
        console.log("Connected to the database.");
    })
    .catch(() => {
        console.log("Database Connection Failed");
    });

//app.use("/students",studentRouter)
app.use("/api/products",productRouter)
app.use("/api/users", userRouter)
app.use("/api/orders", orderRouter)
app.use("/api/reviews", reviewRouter);
//studentwa main road ekata plug karanne methanin
//app eke /students kiyana subroute ekata kawru hari awoth ekata studentRouter eka plug karanna

app.listen(3000,()=>
{
    console.log('server is running port 3000..');
}
)


//app.listen(3000,successfullyStarted)
//app.start eka normally yatin thamai danne

