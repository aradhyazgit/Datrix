const express = require("express");
const { getAllUsers, getUserById, deleteUserById } = require("../controllers/userControllers.js");
const { protect, adminOnly } = require("../middlewares/authMiddleware.js");
const router = express.Router();    

// User management routes
router.get("/", protect, adminOnly, getAllUsers); // Get all users (admin only)
router.get("/:id", protect, getUserById); // Get a specific user by ID 

module.exports = router;

