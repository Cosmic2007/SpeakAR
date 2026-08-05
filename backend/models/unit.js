const mongoose = require("mongoose");

const unitSchema = new mongoose.Schema(
  {
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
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

unitSchema.index({ courseId: 1, order: 1 }, { unique: true });

module.exports = mongoose.model("Unit", unitSchema);
