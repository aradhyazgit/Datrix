const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

// @desc Register a new user
// @route POST /api/auth/register
// @access Public
const registerUser = async (req, res) => {
  try {
    console.log("✅ Register handler called");

    const { name, email, password, profileimageURL, adminInviteToken } = req.body;
    console.log("Body received:", req.body);

    console.log("Checking if user exists...");
    const userExists = await User.findOne({ email });
    console.log("User exists result:", userExists);

    if (userExists) {
      console.log("User already exists. Aborting registration.");
      return res.status(400).json({ message: "Email already registered" });
    }

    console.log("Generating salt...");
    const salt = await bcrypt.genSalt(10);
    console.log("Salt generated");

    console.log("Hashing password...");
    const hashedPassword = await bcrypt.hash(password, salt);
    console.log("Password hashed");

    let role = "user";
    if (adminInviteToken && adminInviteToken === process.env.ADMIN_INVITE_TOKEN) {
      role = "admin";
    }
    console.log("Role determined:", role);

    console.log("Creating user...");
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      profileimageURL,
      role
    });
    console.log("User created:", user);

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      profileimageURL: user.profileimageURL,
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error("Register error:", error);

    // Handle duplicate key error as fallback (optional, defensive coding)
    if (error.code === 11000) {
      return res.status(400).json({ message: "Email already registered", error: error.message });
    }

    res.status(500).json({ message: "Server error", error: error.message });
  }
};


//@desc Login a user
//@route POST /api/auth/login
//@access Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }
   // Compare password
   console.log('Comparing passwords...');
   console.log('Input password:', password);
   console.log('Stored hash:', user.password);
   
   const isMatch = await bcrypt.compare(password, user.password);
   console.log('Password match result:', isMatch);
   
   if (!isMatch) {
    console.log('Password comparison failed');
    return res.status(400).json({ message: "Invalid credentials" });
   }

   //Return user data with jwt
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      profileimageURL: user.profileimageURL,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

//@desc Get user data
//@route GET /api/auth/profile
//@access Private
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

//@desc Update user data
//@route PUT /api/auth/profile
//@access Private
const updateUserProfile = async (req, res) => {
  try {
   

     const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;
    if (req.body.password) {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(req.body.password, salt);
    }
    const updatedUser = await user.save();
    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      token: generateToken(updatedUser._id),
    });

  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = {  registerUser,  loginUser,  getUserProfile, updateUserProfile};

