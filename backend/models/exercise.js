const mongoose = require("mongoose");

const exerciseSchema = new mongoose.Schema(
  {
    lessonId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Lesson",
      required: true,
      index: true
    },
    order: {
      type: Number,
      required: true
    },
    type: {
      type: String,
      required: true,
      enum: ["translate_text", "mcq_meaning", "word_match", "fill_blank"]
    },
    prompt: {
      type: String,
      required: true,
      trim: true
    },
    choices: {
      type: [String],
      default: []
    },
    answer: {
      type: mongoose.Schema.Types.Mixed,
      required: true
    },
    hint: {
      type: String,
      default: "",
      trim: true
    },
    xp: {
      type: Number,
      default: 10,
      min: 1
    },
    audioUrl: {
      type: String,
      default: "",
      trim: true
    }
  },
  { timestamps: true }
);

exerciseSchema.index({ lessonId: 1, order: 1 }, { unique: true });

module.exports = mongoose.model("Exercise", exerciseSchema);
