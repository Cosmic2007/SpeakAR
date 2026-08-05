const path = require("path");
const mongoose = require("mongoose");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });
const User = require("../models/user");

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/speakar";
const LOCAL_MONGO_URI = "mongodb://127.0.0.1:27017/speakar";

async function run() {
  try {
    try {
      await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
      console.log("Connected to MongoDB (Primary)");
    } catch (primaryErr) {
      if (MONGO_URI !== LOCAL_MONGO_URI) {
        console.log("Primary MongoDB failed, attempting local fallback...");
        await mongoose.connect(LOCAL_MONGO_URI, { serverSelectionTimeoutMS: 5000 });
        console.log("Connected to MongoDB (Fallback)");
      } else {
        throw primaryErr;
      }
    }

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
