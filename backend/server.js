const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const authRoutes = require("./routes/auth");
const learningRoutes = require("./routes/learning");
const ttsRoutes = require("./routes/tts");
const chatRoutes = require("./routes/chat");
const arRoutes = require("./routes/arRoutes");
const arVisionRoutes = require("./routes/ar");
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const User = require("./models/user");

const app = express();

app.use(cors());
app.use(express.json({ limit: "12mb" }));
app.use("/api/auth", authRoutes);
app.use("/api", learningRoutes);
app.use("/api", ttsRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/ar", arRoutes);
app.use("/api/ar/vision", arVisionRoutes);

// MongoDB connection with automatic fallback
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/speakar";
const LOCAL_MONGO_URI = "mongodb://127.0.0.1:27017/speakar";

async function connectDB() {
  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    console.log("MongoDB Connected (Primary)");
  } catch (primaryErr) {
    console.log("Primary MongoDB Connection Warning:", primaryErr.message);
    if (MONGO_URI !== LOCAL_MONGO_URI) {
      console.log("Attempting fallback connection to local MongoDB...");
      try {
        await mongoose.connect(LOCAL_MONGO_URI, { serverSelectionTimeoutMS: 5000 });
        console.log("MongoDB Connected (Fallback to local MongoDB)");
      } catch (fallbackErr) {
        console.log("Local MongoDB Connection Error:", fallbackErr.message);
      }
    }
  }

  if (mongoose.connection.readyState === 1) {
    try {
      await User.collection.dropIndex("username_1");
      console.log("Dropped legacy unique index on username");
    } catch (error) {
      const message = String(error?.message || "");
      if (!message.includes("index not found") && !message.includes("ns not found")) {
        console.log("Index migration warning:", message);
      }
    }
  } else {
    console.warn("WARNING: MongoDB is not connected. API database operations will fail until MongoDB connection is restored.");
  }
}

connectDB();

// Test route
app.get("/", (req, res) => {
  res.send("SpeakAR Backend Running");
});

const PORT = process.env.PORT || 5000;

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;
