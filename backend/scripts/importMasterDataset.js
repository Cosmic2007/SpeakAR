const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const datasetDir = path.join(__dirname, "..", "content", "seed_dataset");

const connectDB = async () => {
  const primaryUri = process.env.MONGO_URI;
  const fallbackUri = "mongodb://127.0.0.1:27017/speakar";

  if (primaryUri) {
    try {
      console.log("Connecting to primary MongoDB URI...");
      await mongoose.connect(primaryUri, { serverSelectionTimeoutMS: 5000 });
      console.log("Connected to primary MongoDB.");
      return;
    } catch (err) {
      console.warn("Primary MongoDB connection timed out or failed:", err.message);
      console.log("Attempting fallback connection to local MongoDB...");
    }
  }

  try {
    await mongoose.connect(fallbackUri, { serverSelectionTimeoutMS: 5000 });
    console.log("Connected to local MongoDB (mongodb://127.0.0.1:27017/speakar).");
  } catch (err) {
    console.error("Local MongoDB connection failed:", err.message);
    process.exit(1);
  }
};

const fileToCollectionMap = {
  "languages.json": "languages",
  "categories.json": "categories",
  "vocabulary.json": "vocabularies",
  "flashcards.json": "flashcards",
  "pronunciation.json": "pronunciations",
  "grammar.json": "grammars",
  "conversations.json": "conversations",
  "sentences.json": "sentences",
  "quizzes.json": "quizzes",
  "speaking.json": "speakings",
  "listening.json": "listenings",
  "reading.json": "readings",
  "writing.json": "writings",
  "ar_objects.json": "ar_objects",
  "gamification.json": "gamifications",
  "idioms.json": "idioms",
  "slang.json": "slang",
  "cultural_notes.json": "cultural_notes",
  "pronunciation_audio.json": "pronunciation_audios",
  "learning_paths.json": "learning_paths"
};

const importMasterDataset = async () => {
  await connectDB();
  const db = mongoose.connection.db;

  console.log("\nStarting import of 20 Master Datasets into MongoDB...\n");

  for (const [filename, collectionName] of Object.entries(fileToCollectionMap)) {
    const filePath = path.join(datasetDir, filename);

    if (!fs.existsSync(filePath)) {
      console.warn(`File not found: ${filePath}. Run 'node generateMasterDataset.js' first.`);
      continue;
    }

    const rawData = fs.readFileSync(filePath, "utf8");
    const parsedData = JSON.parse(rawData);

    const collection = db.collection(collectionName);
    await collection.deleteMany({});

    if (Array.isArray(parsedData)) {
      if (parsedData.length > 0) {
        await collection.insertMany(parsedData);
        console.log(`✓ Imported ${parsedData.length} records into '${collectionName}' collection.`);
      } else {
        console.log(`- '${collectionName}' dataset was empty.`);
      }
    } else {
      await collection.insertOne(parsedData);
      console.log(`✓ Imported object configuration into '${collectionName}' collection.`);
    }
  }

  console.log("\nMaster Dataset Import Completed Successfully!");
  await mongoose.connection.close();
  process.exit(0);
};

importMasterDataset().catch((err) => {
  console.error("Master dataset import failed:", err);
  process.exit(1);
});
