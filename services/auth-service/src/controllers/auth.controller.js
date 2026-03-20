const User = require("../models/User");
const bcrypt = require("bcryptjs");
const generateToken = require("../utils/generateToken");


// ================= REGISTER =================
exports.register = async (req,res)=>{

  try{
    const {name,email,password} = req.body;

    const exist = await User.findOne({email});
    if(exist)
      return res.status(400)
        .json({message:"User already exists"});

    const hashedPassword =
      await bcrypt.hash(password,10);

    const user = await User.create({
      name,
      email,
      password:hashedPassword
    });

    res.status(201).json({
      token: generateToken(user._id),
      user:{
        id:user._id,
        name:user.name,
        email:user.email
      }
    });

  }catch(err){
    res.status(500).json({message:err.message});
  }
};


// ================= LOGIN =================
// ================= LOGIN =================
exports.login = async (req,res)=>{
  try{
    const {email,password} = req.body;

    const user = await User.findOne({email});

    if(!user){
      return res.status(400).json({
        message:"Invalid credentials"
      });
    }

    const match =
      await bcrypt.compare(password,user.password);

    if(!match){
      return res.status(400).json({
        message:"Invalid credentials"
      });
    }

    const token = generateToken(user._id);

    return res.status(200).json({
      token,
      user:{
        id:user._id,
        name:user.name,
        email:user.email
      }
    });

  }catch(err){
    console.error(err);
    return res.status(500).json({
      message:err.message
    });
  }
};