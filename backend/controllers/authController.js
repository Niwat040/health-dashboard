const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");


// สร้าง JWT Token
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};


// REGISTER
const register = async (req, res) => {
  try {

    const { name, email, password, role } = req.body;


    // ตรวจข้อมูล
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Please provide name, email and password"
      });
    }


    // ตรวจ email ซ้ำ
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already registered"
      });
    }


    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);


    // สร้าง User
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || "user"
    });


    // สร้าง Token
    const token = generateToken(user._id);


    res.status(201).json({
      message: "Register successful",

      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      },

      token
    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }
};


// LOGIN
const login = async (req, res) => {
  try {

    const { email, password } = req.body;


    if (!email || !password) {
      return res.status(400).json({
        message: "Please provide email and password"
      });
    }


    // หา User
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }


    // ตรวจ Password
    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );


    if (!passwordMatch) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }


    // สร้าง Token
    const token = generateToken(user._id);


    res.status(200).json({
      message: "Login successful",

      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      },

      token
    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }
};


module.exports = {
  register,
  login
};