const mongoose = require("mongoose");

const userProgressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
      index: true
    },
    currentUnitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Unit",
      default: null
    },
    currentLessonId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Lesson",
      default: null
    },
    totalXpAwarded: {
      type: Number,
      default: 0
    },
    totalAttempts: {
      type: Number,
      default: 0
    },
    totalCorrectAnswers: {
      type: Number,
      default: 0
    },
    lastExerciseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Exercise",
      default: null
    }
  },
  { timestamps: true }
);

userProgressSchema.index({ userId: 1, courseId: 1 }, { unique: true });

module.exports = mongoose.model("UserProgress", userProgressSchema);
