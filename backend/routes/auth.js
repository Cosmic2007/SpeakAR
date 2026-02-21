const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user");

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "secretkey";
const normalizeLanguage = (value, fallback) =>
  String(value || fallback).toLowerCase().trim();
const normalizeUsername = (value) => String(value || "").trim();
const startOfUtcDay = (date) =>
  new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
const dayDiffUtc = (fromDate, toDate) =>
  Math.floor((startOfUtcDay(toDate).getTime() - startOfUtcDay(fromDate).getTime()) / 86400000);

const toFrontendUser = (user) => {
  const totalXP = user.xp || 0;
  const level = Math.max(user.level || 1, Math.floor(totalXP / 100) + 1);
  const currentXP = totalXP % 100;

  return {
    id: String(user._id),
    name: user.username,
    email: user.email,
    avatar: "",
    level,
    totalXP,
    currentXP,
    xpToNextLevel: 100,
    streak: user.streak || 0,
    joinedDate: user.createdAt ? new Date(user.createdAt).toISOString() : new Date().toISOString(),
    achievements: [],
    learningLanguage: normalizeLanguage(user.learningLanguage, "es"),
    nativeLanguage: normalizeLanguage(user.nativeLanguage, "en")
  };
};

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: "Missing auth token" });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.userId = payload.id;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

// REGISTER
router.post("/register", async (req, res) => {
  try {
    const { username, email, password, learningLanguage, nativeLanguage } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ message: "username, email and password are required" });
    }
    const normalizedUsername = normalizeUsername(username);
    if (normalizedUsername.length < 2) {
      return res.status(400).json({ message: "username must be at least 2 characters" });
    }
    const normalizedEmail = String(email).toLowerCase().trim();

    const user = await User.findOne({ email: normalizedEmail });

    if (user) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const normalizedLearningLanguage = normalizeLanguage(learningLanguage, "es");
    const normalizedNativeLanguage = normalizeLanguage(nativeLanguage, "en");

    const newUser = new User({
      username: normalizedUsername,
      email: normalizedEmail,
      password: hashedPassword,
      learningLanguage: normalizedLearningLanguage,
      nativeLanguage: normalizedNativeLanguage
    });
    await newUser.save();

    res.status(201).json({ message: "User registered successfully" });

  } catch (error) {
    console.error("Register error:", error);
    if (error?.code === 11000) {
      const duplicateField = Object.keys(error.keyPattern || {})[0];
      if (duplicateField === "email") {
        return res.status(400).json({ message: "Email already registered. Please sign in." });
      }
      if (duplicateField === "username") {
        return res.status(400).json({ message: "Username is already taken. Please choose another one." });
      }
      return res.status(400).json({ message: "Duplicate account data." });
    }
    res.status(500).json({ message: "Server error" });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "email and password are required" });
    }
    const normalizedEmail = String(email).toLowerCase().trim();

    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(400).json({ message: "User not found. Please sign up." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user._id },
      JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      token,
      user: toFrontendUser(user)
    });

  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/profile", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.json({ user: toFrontendUser(user) });
  } catch (error) {
    console.error("Profile error:", error);
    return res.status(500).json({ message: "Server error" });
  }
});

router.put("/profile", authMiddleware, async (req, res) => {
  try {
    const { username, learningLanguage, nativeLanguage } = req.body || {};
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (username !== undefined) {
      const normalizedUsername = normalizeUsername(username);
      if (normalizedUsername.length < 2) {
        return res.status(400).json({ message: "username must be at least 2 characters" });
      }
      user.username = normalizedUsername;
    }

    if (learningLanguage !== undefined) {
      user.learningLanguage = normalizeLanguage(learningLanguage, "es");
    }

    if (nativeLanguage !== undefined) {
      user.nativeLanguage = normalizeLanguage(nativeLanguage, "en");
    }

    await user.save();
    return res.json({ user: toFrontendUser(user), message: "Profile updated successfully" });
  } catch (error) {
    console.error("Profile update error:", error);
    return res.status(500).json({ message: "Server error" });
  }
});

router.get("/leaderboard", authMiddleware, async (req, res) => {
  try {
    const users = await User.find({}, "username xp level streak createdAt").sort({
      xp: -1,
      level: -1,
      createdAt: 1
    });

    const entries = users.slice(0, 50).map((user, index) => ({
      id: String(user._id),
      rank: index + 1,
      name: user.username,
      avatar: "",
      level: user.level || 1,
      xp: user.xp || 0,
      streak: user.streak || 0,
      isCurrentUser: String(user._id) === String(req.userId)
    }));

    return res.json({ entries });
  } catch (error) {
    console.error("Leaderboard error:", error);
    return res.status(500).json({ message: "Server error" });
  }
});

router.post("/progress/xp", authMiddleware, async (req, res) => {
  try {
    const amount = Number(req.body?.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ message: "amount must be a positive number" });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const now = new Date();
    if (!user.lastStreakAt) {
      user.streak = (user.streak || 0) + 1;
      user.lastStreakAt = now;
    } else {
      const daysSinceLastStreak = dayDiffUtc(new Date(user.lastStreakAt), now);
      if (daysSinceLastStreak === 1) {
        user.streak = (user.streak || 0) + 1;
        user.lastStreakAt = now;
      } else if (daysSinceLastStreak > 1) {
        user.streak = 1;
        user.lastStreakAt = now;
      }
    }

    user.xp = (user.xp || 0) + Math.floor(amount);
    user.level = Math.max(user.level || 1, Math.floor((user.xp || 0) / 100) + 1);
    await user.save();

    return res.json({ user: toFrontendUser(user) });
  } catch (error) {
    console.error("XP update error:", error);
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
