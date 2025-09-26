const express = require("express");
const { registerUser, loginUser, getUserProfile, updateUserProfile } = require("../controllers/authControllers");
const { protect } = require("../middlewares/authMiddleware");
const upload = require("../middlewares/uploadMiddleware");
const router = express.Router();

console.log("✅ authRoutes.js loaded");

router.post("/register", registerUser);


// router.post("/register", (req, res) => {
//     console.log("✅ Register route hit");
//     console.log("Body:", req.body);

//     res.json({ message: "Register successful", data: req.body });
// });

router.post("/login", loginUser);


  // Handle login
router.get("/profile", protect, getUserProfile);  // Handle getting user profile
router.put("/profile", protect, updateUserProfile);  // Handle updating user profile
 
router.post("/upload-image", upload.single("image"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "No file uploaded" });
  }

  const imageUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
  res.status(200).json({ imageUrl });
});

module.exports = router;
//backend/routes/authRoutes.js