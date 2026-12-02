import User from "../models/user.js";
import bcrypt from "bcrypt";
//import bcrypt from "bcryptjs";
//bcrypt and bcrypt.js kiyana dekamaa use karanna be.token output ek denne ne
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import axios from "axios";
import nodemailer from "nodemailer";
import OTP from "../models/otp.js";
dotenv.config();

export function createUser(req, res) {
  if (req.body.role == "admin") {
    if (req.user != null) {
      if (req.user.role != "admin") {
        res.status(403).json({
          message: "You are not authorized to create an admin accounts",
        });
        return;
      }
    } else {
      res.status(403).json({
        message:
          "You are not authorized to create an admin account.Login First",
      });
      return;
    }
  }

  const hashedPassword = bcrypt.hashSync(req.body.password, 10);

  //Ape database eke save karanna puluwan widiye user kenek hadagannawa
  const user = new User({
    firstName: req.body.firstName,
    lastName: req.body.lastName,
    email: req.body.email,
    //password:req.body,password,
    password: hashedPassword,

    role: req.body.role,
  });

  user
    .save()
    .then(() => {
      res.json({
        message: "User Created Successfully",
      });
    })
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
        error: error.message,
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
        message: "User not Found",
      });
    }

    const isPasswordCorrect = bcrypt.compareSync(password, user.password);


if (user == null) {
  return res.status(404).json({
    message: "User not Found",
  });
}

// block karapu user kenek nm login wenna dennepa
if (user.isBlocked) {
  return res.status(403).json({
    message: "Your account has been blocked by the admin.",
  });
}

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: "Invalid Password",
      });
    }

    const token = jwt.sign(
      {
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        Image: user.Image,
      },
      process.env.JWT_KEY,
      { expiresIn: "1d" },
    );

    return res.status(200).json({
      message: "Login Successful",
      token: token,
      role: user.role,
    });
  } catch (error) {
    console.log("Login Error:", error);

    return res.status(500).json({
      message: "Login Failed",
      error: error.message,
    });
  }
}

//request ekk awama ea ewana user null d balanawa.user admin newe nm false return krnwa.e dekama newe nm admin kiyla true return krnw
// ekama code eka aye aye liyana eka nawaththanna meka liyagannawa.
//Me function eka use karanne anik function athulemai.Api endpoint wala newe

export async function loginWithGoogle(req, res) {
  const token = req.body.accessToken;
  if (token == null) {
    res.status(400).json({
      message: "Access token is required",
    });
    return;
  }

  const response = await axios.get(
    "https://www.googleapis.com/oauth2/v3/userinfo",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );
  console.log(response.data);
  const user = await User.findOne({
    email: response.data.email,
  });

  if (user == null) {
    const newUser = new User({
      email: response.data.email,
      firstName: response.data.given_name,
      lastName: response.data.family_name,
      password: "googleUser",
      image: response.data.picture,
    });

    await newUser.save();
    const token = jwt.sign(
      {
        email: newUser.email,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        role: newUser.role,
        image: newUser.image,
      },
      process.env.JWT_KEY,
    );

    res.json({
      message: "Login successful",
      token: token,
      role: newUser.role,
    });
  } else {

if (user.isBlocked) {
    return res.status(403).json({
      message: "Your account has been blocked by the admin.",
    });
  }

    const token = jwt.sign(
      {
        email: user.email,
        firstName:user.firstName,
        lastName: user.lastName,
        role: user.role,
        image: user.image,
      },
      process.env.JWT_KEY,
    );

    res.json({
      message: "Login successful",
      token: token,
      role: user.role,
    });
  }
}

const transport = nodemailer.createTransport({
  host: "142.251.12.109",
  port: 587,
  secure: false,
  requireTLS: true,

  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },

  tls: {
    servername: "smtp.gmail.com",
  },

  connectionTimeout: 30000,
  greetingTimeout: 30000,
  socketTimeout: 30000,
});
export async function sendOTP(req, res) {
  try {
    const randomOTP = Math.floor(100000 + Math.random() * 900000);
    const email = req.body.email;

    if (!email) {
      return res.status(400).json({
        message: "Email is required",
      });
    }

    const user = await User.findOne({
      email: email,
    });

    if (user == null) {
      return res.status(404).json({
        message: "user not found!",
      });
    }

    // delete all previous OTPs for this email
    await OTP.deleteMany({
      email: email,
    });

    const otp = new OTP({
      email: email,
      otp: randomOTP, // passing random otp
    });

    await otp.save();

    const message = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Resetting Password",
      text: "Your password reset OTP is " + randomOTP,
    };

    const info = await transport.sendMail(message);

    return res.status(200).json({
      message: "OTP sent successfully",
    });
  } catch (error) {
    console.log("Email Error:", error);

    return res.status(500).json({
      message: "Failed to send OTP",
      error: error.message,
    });
  }
}

export async function resetPassword(req, res) {
  try {
    const otp = req.body.otp;
    const email = req.body.email;
    const newPassword = req.body.newPassword;

    const response = await OTP.findOne({
      email: email,
    });

    if (response == null) {
      return res.status(404).json({
        message: "No otp request found please try again",
      });
    }

    if (String(otp).trim() === String(response.otp)) {
      await OTP.deleteMany({
        email: email,
      });

      const hashedPassword = bcrypt.hashSync(newPassword, 10);

      await User.updateOne(
        { email: email },
        {
          password: hashedPassword,
        }
      );

      return res.json({
        message: "password hasbeen reset successfully",
      });
    } else {
      return res.status(403).json({
        message: "otp are not matching",
      });
    }
  } catch (error) {
    console.log("Reset Password Error:", error);
    return res.status(500).json({
      message: "Failed to reset password",
      error: error.message,
    });
  }
}


export function getUser(req, res) {
  if (req.user == null) {
    res.status(403).json({
      message: "You are not authorized to view user details"
    });
    return;
  } else {
    res.json({
      ...req.user

    });
  }
}


export function isAdmin(req) {
  if (req.user == null) {
    return false;
  }

  if (req.user.role != "admin") {
    return false;
  }
  return true;
}


export async function getAllUsersForAdmin(req, res) {
  if (!isAdmin(req)) {
    return res.status(403).json({ message: "Access denied. Admin only." });
  }

  try {
    const users = await User.find().select("-password").sort({ _id: -1 });
    return res.status(200).json({ users });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to load users",
      error: error.message,
    });
  }
}

export async function toggleUserBlock(req, res) {
  if (!isAdmin(req)) {
    return res.status(403).json({ message: "Access denied. Admin only." });
  }

  try {
    const { userId } = req.params;
    const { isBlocked } = req.body;

    if (typeof isBlocked !== "boolean") {
      return res.status(400).json({ message: "isBlocked must be a boolean" });
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { isBlocked },
      { new: true }
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      message: isBlocked ? "User blocked successfully" : "User unblocked successfully",
      user: updatedUser,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to update user status",
      error: error.message,
    });
  }
}