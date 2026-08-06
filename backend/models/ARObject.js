const mongoose = require("mongoose");

const arObjectSchema = new mongoose.Schema(
  {
    objectName: { type: String, required: true, index: true },
    category: { type: String, default: "Everyday Objects" },
    translations: {
      english: { type: String, default: "" },
      spanish: { type: String, default: "" },
      french: { type: String, default: "" },
      german: { type: String, default: "" },
      italian: { type: String, default: "" },
      portuguese: { type: String, default: "" },
      hindi: { type: String, default: "" },
      telugu: { type: String, default: "" },
      kannada: { type: String, default: "" },
      japanese: { type: String, default: "" },
      korean: { type: String, default: "" },
      chinese: { type: String, default: "" }
    },
    ipa: { type: String, default: "" },
    pronunciation: { type: String, default: "" },
    difficulty: { type: String, default: "A1" },
    xp: { type: Number, default: 20 },
    exampleSentence: { type: String, default: "" },
    audioFile: { type: String, default: "" },
    imageLabel: { type: String, index: true },
    confidenceThreshold: { type: Number, default: 0.65 },
    boundingBoxColor: { type: String, default: "#4CAF50" }
  },
  { collection: "ar_objects", timestamps: true }
);

module.exports = mongoose.model("ARObject", arObjectSchema);
