const Task = require('../models/Task');
const User = require("../models/User"); 
const bcrypt = require("bcryptjs");

//@desc Get all users (Admin only)
//@route GET /api/users
//@access Private/Admin
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({role:'user'}).select("-password");
    if (!users) {
      return res.status(404).json({ message: "No users found" });
    }


    // Add task count to each user
    const usersWithTaskCount = await Promise.all(users.map(async (user) => {
      const pendingTasks = await Task.countDocuments({ assignedTo: user._id, status: 'pending' });
      const inProgressTasks = await Task.countDocuments({ assignedTo: user._id, status: 'in-progress' });
      const completedTasks = await Task.countDocuments({ assignedTo: user._id, status: 'completed' });

      return {
        ...user._doc,
        pendingTasks,
        inProgressTasks,
        completedTasks
      };
    }));

    res.status(200).json(usersWithTaskCount);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

//@desc Get user by ID (Admin only) 
//@route GET /api/users/:id
//@access Private/Admin
// const getUserById = async (req, res) => {
//   try {
//   } catch (error) {
//     res.status(500).json({ message: "Server error", error: error.message });
//   }
// };

const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(user);

  } catch (error) {
    console.error("Error in getUserById:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = { getAllUsers, getUserById };
