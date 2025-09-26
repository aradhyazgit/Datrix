require ("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const mongoose = require("mongoose");
const connectDB = require("./config/db.js");

const authRoutes = require("./routes/authRoutes.js");
const userRoutes = require("./routes/userRoutes.js");

const app = express();
 
console.log("✅ Server starting...");

app.use("/uploads", express.static("uploads"));


//middleware to handle cors
app.use(cors(
    {
        origin: process.env.CLIENT_URL || "*",
        methods: ["GET", "POST", "PUT", "DELETE"],
        allowedHeaders: ["Content-Type", "Authorization"]
    }
));

//Connect DB
connectDB();

//middleware
app.use(express.json());


console.log("PORT:", process.env.PORT);
console.log("MONGO_URI:", process.env.MONGO_URI ? "Loaded" : "Not Loaded");
console.log("JWT_SECRET:", process.env.JWT_SECRET ? "Loaded" : "Not Loaded");
console.log("ADMIN_INVITE_TOKEN:", process.env.ADMIN_INVITE_TOKEN ? "Loaded" : "Not Loaded");


app.use((req, res, next) => {
    console.log("➡️ Incoming request");
    console.log("Method:", req.method);
    console.log("URL:", req.url);
    console.log("Headers:", req.headers);
    console.log("Body:", req.body);
    next();
});

app.use((err, req, res, next) => {
    console.error("Unhandled error:", err.stack);
    res.status(500).json({ message: "Internal Server Error", error: err.message });
});


//Routes
// app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/auth", authRoutes); 

app.use("/api/users", require("./routes/userRoutes"));

// app.use("/api/tasks", require("./routes/taskRoutes"));
// app.use("/api/reports", require("./routes/reportRoutes"));


// Error handler for invalid JSON
app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({ message: "Invalid JSON" });
    }
    next();
});

//Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
}); 
