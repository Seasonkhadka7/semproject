import bcrypt from "bcrypt";
import * as crypto from 'crypto';
import Joi from "joi";
import User from "../models/userModel.js";

import AppError from "../utils/errorUtil.js";
import sendEmail from "../utils/sendEmail.js";

const cookieOptions={
  maxAge:7*24*60*60*1000,
  httpOnly:true,
  secure:true
}
const signup = async (req, res, next) => {
  const { username , email,password } = req.body;

  const registerSchema = Joi.object({
    username: Joi.string().min(5).max(50).trim().required(),
    email: Joi.string().email().required(),
    password: Joi.string()
      .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@#$!%*?&])[A-Za-z\d@#$!%*?&]{8,}$/)
      .required()
      .messages({
        'string.pattern.base': 'Password must be 8+ characters with uppercase, lowercase, digit, and special character'
      })
  });
  const { error } = registerSchema.validate(req.body);
  if (error) {
    return next(error);
  }
  
  const emailExists = await User.findOne({ email, status: true });

 
  if (emailExists) {
    return next(new AppError("Email already exists", 400));
  }
  
  const hashPassword=await bcrypt.hash(password,10);  
 
  let user = await User.create({
    fullName:username,
    email,
    password:hashPassword
  });
  if(!user){
    return next(new AppError("Could not create user",400));
  }
  res.status(200).json({
    success:true,
    message:"User created successfully",
    user
  })
};
const setPassword=async(req,res)=>{
  const {password,token}=req.body;

  try{
    const setPasswordToken = crypto
    .createHash('sha256')
    .update(token)
    .digest('hex');
    const user=await User.findOne({ setPasswordToken,setPasswordExpiry:{$gt:Date.now()}});
    if(!user){
      await User.findOneAndDelete({setPasswordToken})
      return next(new AppError('Token is invalid or expired,please try again',400))
    }
    const hashPassword=await bcrypt.hash(password,10);  
    user.password=hashPassword;
    user.status=true;
    user.setPasswordToken=undefined;
    user.setPasswordExpiry=undefined;
    await user.save();
    user.password=undefined;
    res.status(200).json({
      success:true,
      message:"Password set successfully",
      user
    })
  }catch(error){
    
  }

}
const confirm=async(req,res,next)=>{
  const {token:setPasswordToken}=req.params;
  try{
    const user=await User.findOne({setPasswordToken,status:true});

    if(!user){
      return next(new AppError("You have not set password. Please set password first",400))
    }
    res.status(200).json({
      success:true,
      message:"Successfully confirmed"
    })
  }catch(error){
    console.log(error);
  }
}
const getProfile = (req, res) => {};
const login = async (req, res, next) => {
  const { email, password } = req.body;
  //Validate the incoming data
  const userSchema = Joi.object({
    email: Joi.string().email().trim().required(),
    password: Joi.string().required(),
  });
  const { error } = userSchema.validate(req.body);
  if (error) {
    return next(error);
  }
 
  try {
    //check if the user with given email exists or not
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return next(new AppError("User not found", 400));
    }
    //Check the hashed password with the database password
    const match = await bcrypt.compare(password, user.password);
    //if it does not match, return an error or else respond with json data
    if (!match) {
      return next(new AppError("Password does not match. Try again!!"));
    }
    res.status(200).json({
      success: "true",
      message: "Logged in succesfully",
      user
    });
  } catch (error) {
    return next(error);
  }
};

const getUserDetails = async (req, res, next) => {
  try {
    const users = await User.find({status:true});
    if (!users) {
      return next(new AppError("No any users", 400));
    }

    res.status(200).json({
      sucess: true,
      message: "Users Details fetched successfully",
      users,
    });
  } catch (e) {
    return next(new AppError(e.message, 500));
  }
};

//delete case
const removeUser = async (req, res, next) => {
  try {
    const userId = req.params.userId;
    const user = await User.findById(userId);
    if (!user) {
      return next(new AppError('User not found', 404));
    }

    // perform hard delete from DB
    const deleted = await User.findByIdAndDelete(userId);
    console.log(`removeUser: requested id=${userId}, deleted=${!!deleted}`);
    if (!deleted) {
      return next(new AppError('User not found or could not be deleted', 404));
    }

    const email = user.email;
    const subject = "Account deleted";
    const message = `Hello ${user.fullName},<br/>
            Your account has been deleted.<br/>
            Thank you,<br/>
            Bhatbhateni Futsal`;

    try {
      await sendEmail(email, subject, message);
    } catch (error) {
      console.log('sendEmail error:', error?.message || error);
    }

    res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting user:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};
const editUser = async (req, res) => {
  try{
    const { fullName, email, userId } = req.body;
    // basic validation
    if (!fullName || !email || !userId) {
      return res.status(400).json({ success: false, message: 'fullName, email and userId are required' });
    }
    await User.findByIdAndUpdate(userId, { fullName, email });
    res.status(200).json({
      success:true,
      message:"User edited successfully"
    })
  }catch(error) {
    console.error(error);
  }
}
const logout=async(req,res)=>{
  const { refreshToken } = req.cookies;
  // delete refresh token from db
  try {
    if (typeof JwtService !== 'undefined' && JwtService.removeToken) {
      await JwtService.removeToken(refreshToken);
    }
  } catch (e) {
    console.warn('JwtService not available or removeToken failed', e?.message || e);
  }
  // delete cookies
  res.clearCookie('refreshToken');
  res.clearCookie('token');

  
  res.status(200).json({
    success:true,
    message:"Logged out successfully"
  })
}
export { confirm, editUser, getProfile, getUserDetails, login, logout, removeUser, setPassword, signup };

