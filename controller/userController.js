import User from "../models/user.js" 
import bcrypt from "bcrypt";
//import bcrypt from "bcryptjs";
//bcrypt and bcrypt.js kiyana dekamaa use karanna be.token output ek denne ne 
import jwt from "jsonwebtoken";
import dotenv from 'dotenv';
dotenv.config();

export function createUser(req,res){
    
if(req.body.role == "admin"){
    if(req.user != null){
        if(req.user.role != "admin"){
            res.status(403).json({
                message:"You are not authorized to create an admin accounts"
            })
            return
        }
    }else{
        res.status(403).json({
            message:"You are not authorized to create an admin account.Login First"
        })
        return
    }
}


    const hashedPassword=bcrypt.hashSync(req.body.password,10)
    
//Ape database eke save karanna puluwan widiye user kenek hadagannawa
const user=new User({
  firstName:req.body.firstName,
  lastName:req.body.lastName,
  email:req.body.email,
  //password:req.body,password,
    password:hashedPassword,

  role:req.body.role  
})

user.save().then(
    ()=>{
        res.json(
            {
                message:"User Created Successfully"
            }
        )
    }
)
/*
.catch(
    ()=>{
        res.json(
            {
               message:"Failed to Create User" 
            }
        )
    }
)

}
*/
.catch((error) => {
    console.log("Create User Error:", error);

    res.status(500).json({
        message: "Failed to Create User",
        error: error.message
    });
});
}

/*
//Me function eka nikan haduwata wadak neh.Route ekakata connect karanna oone
export function loginUser(req,res){
    console.log("Login function called");
    console.log(req.body);

    const email=req.body.email
    const password=req.body.password

    User.findOne({email:email}).then( 
        (user)=>{

            //console.log(user)
            if(user==null){
                res.status(404).json({
                    message:"User not Found"
                })
            }else{
    
                const isPasswordCorrect=bcrypt.compareSync(password,user.password);//user dunnu password eke hash ekai db eke hash ekai harida balanawa

                
        
                
                if (isPasswordCorrect){
//Generate the token and send it to the user
//password eken encrypt wela me information tika enawa token ekta 
                const token=jwt.sign({
                    email:user.email,
                    firstName:user.firstName,
                    lastName:user.lastName,
                    role:user.role,
                    Image:user.Image
                
            },process.env.JWT_KEY
        )
                    
                    res.json({
                        message:"Login Successful",
                        token:token,
                        role:user.role
                    })
                }else{
                    res.status(404).json({
                        message:"Invalid Password"
                    })
                }
            }
        }
    )
}

*/


export async function loginUser(req, res) {
  try {
    console.log("Login function called");
    console.log(req.body);

    const email = req.body.email;
    const password = req.body.password;

    const user = await User.findOne({ email: email });

    if (user == null) {
      return res.status(404).json({
        message: "User not Found"
      });
    }

    const isPasswordCorrect = bcrypt.compareSync(
      password,
      user.password
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: "Invalid Password"
      });
    }

    const token = jwt.sign(
      {
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        Image: user.Image
      },
      process.env.JWT_KEY,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      message: "Login Successful",
      token: token,
      role: user.role
    });

  } catch (error) {
    console.log("Login Error:", error);

    return res.status(500).json({
      message: "Login Failed",
      error: error.message
    });
  }
}


//request ekk awama ea ewana user null d balanawa.user admin newe nm false return krnwa.e dekama newe nm admin kiyla true return krnw
// ekama code eka aye aye liyana eka nawaththanna meka liyagannawa.
//Me function eka use karanne anik function athulemai.Api endpoint wala newe
export function isAdmin(req){
     if(req.user == null){
       return false
    }

    if(req.user.role != "admin"){
        return false
    }
    return true
}