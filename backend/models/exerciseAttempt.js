const mongoose = require("mongoose");

const exerciseAttemptSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    exerciseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Exercise",
      required: true,
      index: true
    },
    selectedAnswer: {
      type: mongoose.Schema.Types.Mixed,
      required: true
    },
    isCorrect: {
      type: Boolean,
      required: true
    },
    timeSpentMs: {
      type: Number,
      default: null
    },
    awardedXp: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

exerciseAttemptSchema.index({ userId: 1, exerciseId: 1, createdAt: -1 });

module.exports = mongoose.model("ExerciseAttempt", exerciseAttemptSchema);
