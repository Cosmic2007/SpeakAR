const mongoose = require("mongoose");

const lessonSchema = new mongoose.Schema(
  {
    unitId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Unit",
      required: true,
      index: true
    },
    order: {
      type: Number,
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      default: "",
      trim: true
    }
  },
  { timestamps: true }
);

lessonSchema.index({ unitId: 1, order: 1 }, { unique: true });

module.exports = mongoose.model("Lesson", lessonSchema);
