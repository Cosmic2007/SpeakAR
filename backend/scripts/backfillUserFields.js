const path = require("path");
const mongoose = require("mongoose");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });
const User = require("../models/user");

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/speakar";

async function run() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB");

    const learningLanguageResult = await User.updateMany(
      {
        $or: [
          { learningLanguage: { $exists: false } },
          { learningLanguage: null },
          { learningLanguage: "" }
        ]
      },
      { $set: { learningLanguage: "es" } }
    );

    const nativeLanguageResult = await User.updateMany(
      {
        $or: [
          { nativeLanguage: { $exists: false } },
          { nativeLanguage: null },
          { nativeLanguage: "" }
        ]
      },
      { $set: { nativeLanguage: "en" } }
    );

    const streakResult = await User.updateMany(
      {
        $or: [{ streak: { $exists: false } }, { streak: null }]
      },
      { $set: { streak: 0 } }
    );

    console.log(`Updated learningLanguage for ${learningLanguageResult.modifiedCount} users`);
    console.log(`Updated nativeLanguage for ${nativeLanguageResult.modifiedCount} users`);
    console.log(`Updated streak for ${streakResult.modifiedCount} users`);
  } catch (error) {
    console.error("Migration failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

run();
