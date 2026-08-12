const mongoose = require("mongoose");

const arLearningEventSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    objectClass: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true
    },
    targetLanguage: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true
    },
    translatedWord: {
      type: String,
      default: ""
    },
    confidence: {
      type: Number,
      default: 0.8
    },
    xpAwarded: {
      type: Number,
      default: 0
    },
    source: {
      type: String,
      default: "AR"
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  },
  { collection: "ar_learning_events", timestamps: true }
);

// Compound index to quickly enforce anti-farming per user, object class, and target language
arLearningEventSchema.index({ userId: 1, objectClass: 1, targetLanguage: 1 });

module.exports = mongoose.model("ARLearningEvent", arLearningEventSchema);
