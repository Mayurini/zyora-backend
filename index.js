import express from 'express';
import bodyParser from 'body-parser';
import mongoose from 'mongoose';
import productRouter from './routes/productRouter.js';
import orderRouter from './routes/orderRouter.js';
import userRouter from './routes/userRouter.js'; 
import reviewRouter from "./routes/reviewRouter.js";
import jwt from "jsonwebtoken";
import User from './models/user.js';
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

    if (tokenString != null) {
        const token = tokenString.replace("Bearer ", "");
        console.log(token);

        jwt.verify(token, process.env.JWT_KEY, async (err, decoded) => {
            if (err) {
                console.log("Invalid token");

                return res.status(403).json({
                    message: "Invalid token"
                });
            }

            try {
                // මෙතනින් database එකේ user ගේ latest status එක ගන්නවා
                const dbUser = await User.findOne({ email: decoded.email });

                if (!dbUser) {
                    return res.status(401).json({
                        message: "User not found"
                    });
                }

                if (dbUser.isBlocked) {
                    return res.status(403).json({
                        message: "Your account has been blocked by the admin."
                    });
                }

                console.log(decoded);
                req.user = decoded;

                next();
            } catch (dbError) {
                return res.status(500).json({
                    message: "Failed to verify user status",
                    error: dbError.message
                });
            }
        });
    } else {
        next();
    }
});

        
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

