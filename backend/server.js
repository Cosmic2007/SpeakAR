const authRoutes = require("./routes/auth");
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const User = require("./models/user");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);

// MongoDB connection with fallback
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/speakar";

mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log("MongoDB Connected");
    try {
      await User.collection.dropIndex("username_1");
      console.log("Dropped legacy unique index on username");
    } catch (error) {
      const message = String(error?.message || "");
      if (!message.includes("index not found") && !message.includes("ns not found")) {
        console.log("Index migration warning:", message);
      }
    }
  })
  .catch(err => {
    console.log("MongoDB Connection Error:", err.message);
    process.exit(1);
  });

// Test route
app.get("/", (req, res) => {
  res.send("SpeakAR Backend Running");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
