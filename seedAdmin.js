
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import dotenv from "dotenv";
import User from "./models/user.js";

dotenv.config();

async function createFirstAdmin() {
    try {
        await mongoose.connect(process.env.MONGODB_URL);

        console.log("Database connected");

        // Check whether an admin already exists
        const existingAdmin = await User.findOne({
            role: "admin"
        });

        if (existingAdmin) {
            console.log("Admin account already exists");
            return;
        }

        // Hash password
        const hashedPassword = await bcrypt.hash("Admin@123", 10);

        // Create first admin
        const admin = new User({
            firstName: "System",
            lastName: "Admin",
            email: "admin@gmail.com",
            password: hashedPassword,
            role: "admin"
        });

        await admin.save();

        console.log("First Admin Created Successfully!");
        console.log("Email: admin@gmail.com");
        console.log("Password: Admin@123");

    } catch (error) {
        console.log("Error creating admin:", error);

    } finally {
        await mongoose.disconnect();
    }
}

createFirstAdmin();
