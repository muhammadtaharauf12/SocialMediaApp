
const dotenv = require("dotenv");
dotenv.config();

const express = require("express");
const cors = require("cors");


const connectDB = require("./config/db");

const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/users");
const postRoutes = require("./routes/posts");
const commentRoutes = require("./routes/comments");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

const path = require("path");

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Database connection
connectDB();

// Authentication Routes
app.use("/api/auth", authRoutes);

// User Profile Routes
app.use("/api/users", userRoutes);

// Posts Routes
app.use("/api/posts", postRoutes);

// Comments Routes
app.use("/api/comments", commentRoutes);

// Test route
app.get("/", (req, res) => {
  res.json({
    message: "Connectly API is running!"
  });
});

// Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});