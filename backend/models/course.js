const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    fromLanguage: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },
    toLanguage: {
      type: String,
      required: true,
      lowercase: true,
      trim: true
    },
    description: {
      type: String,
      default: "",
      trim: true
    },
    isPublished: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

courseSchema.index({ fromLanguage: 1, toLanguage: 1, isPublished: 1 });

module.exports = mongoose.model("Course", courseSchema);
