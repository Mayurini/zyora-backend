import mongoose from "mongoose";

const userSchema=mongoose.Schema({
    email:{
        type:String,
        required:true,
        unique:true
    },
    firstName:{
        type:String,
        required:true,
    },
    lastName:{
        type:String,
        required:true
    },
    password:{
        type:String,
        required:true
    },
    role:{
        type:String,
        required:true,
        default:"customer"//kawru hari role ekk noda save kaloth eyawa auto customer role eka deela save karanna
    },
    isBlocked:{
        type:Boolean,
        required:true,
        default:false
    },
    image:{
        type:String,
        required:false,
        default:"https://www.flaticon.com/free-icon/user_16294185"//methana harima url eka website eken hoyla danna
    }

});

const User=mongoose.model("users",userSchema)//me hadagena thiyenne user model eka

export default User