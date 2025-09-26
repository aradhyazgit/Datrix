const jwt =require('jsonwebtoken');
const User = require('../models/User');

//Middleware to protect routes

const protect = async (req, res, next) => {
    try {
        console.log("✅ Protect middleware hit");
        let token = req.headers.authorization;
        console.log("Authorization header:", token);

        if (token && token.startsWith("Bearer ")) {
            token = token.split(" ")[1]; //Extract token
            console.log("Extracted token:", token);

            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            console.log("Decoded token:", decoded);

            req.user = await User.findById(decoded.id).select("-password");
            console.log("User found:", req.user);

            next();
        } else {
            console.log("No token or incorrect format");
            res.status(401).json({ message: "No token, authorization denied" });
        }
    } catch (error) {
        console.log("Token verification failed:", error.message);
        res.status(401).json({ message: "Token failed", error: error.message });
    }
};



//Middleware for Admin-Only access
const adminOnly = (req, res, next) => {
    if (req.user && req.user.role === "admin") {
        next();
    } else {
        res.status(403).json({ message: "Forbidden, admin access only" });
    }
};
module.exports = { protect, adminOnly };