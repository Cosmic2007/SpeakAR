const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const Language = require("../models/language");
const Course = require("../models/course");
const Unit = require("../models/unit");
const Lesson = require("../models/lesson");
const Exercise = require("../models/exercise");

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/speakar";
const LOCAL_MONGO_URI = "mongodb://127.0.0.1:27017/speakar";

const connectDB = async () => {
  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    console.log("MongoDB connected (Primary)");
  } catch (primaryErr) {
    if (MONGO_URI !== LOCAL_MONGO_URI) {
      console.log("Primary MongoDB failed, attempting local MongoDB fallback...");
      await mongoose.connect(LOCAL_MONGO_URI, { serverSelectionTimeoutMS: 5000 });
      console.log("MongoDB connected (Fallback)");
    } else {
      throw primaryErr;
    }
  }
};

const usage = () => {
  console.log("Usage: node scripts/importCourseContent.js <path-to-json>");
  console.log("Example: node scripts/importCourseContent.js content/sample-course.en-fr.json");
};

const loadContent = (inputPath) => {
  const resolvedPath = path.isAbsolute(inputPath)
    ? inputPath
    : path.join(__dirname, "..", inputPath);
  const raw = fs.readFileSync(resolvedPath, "utf8");
  return JSON.parse(raw);
};

const upsertLanguage = async (language) => {
  return Language.findOneAndUpdate(
    { code: String(language.code).toLowerCase().trim() },
    {
      $set: {
        name: language.name,
        script: language.script || ""
      }
    },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  );
};

const main = async () => {
  const inputPath = process.argv[2];
  if (!inputPath) {
    usage();
    process.exit(1);
  }

  const content = loadContent(inputPath);

  if (!content?.fromLanguage?.code || !content?.toLanguage?.code) {
    throw new Error("fromLanguage and toLanguage are required");
  }

  await connectDB();

  const [fromLanguage, toLanguage] = await Promise.all([
    upsertLanguage(content.fromLanguage),
    upsertLanguage(content.toLanguage)
  ]);

  const course = await Course.findOneAndUpdate(
    {
      fromLanguage: fromLanguage.code,
      toLanguage: toLanguage.code,
      title: content.title
    },
    {
      $set: {
        description: content.description || "",
        isPublished: content.isPublished !== false
      }
    },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  );

  for (const unitInput of content.units || []) {
    const unit = await Unit.findOneAndUpdate(
      { courseId: course._id, order: unitInput.order },
      {
        $set: {
          title: unitInput.title,
          description: unitInput.description || ""
        }
      },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    );

    for (const lessonInput of unitInput.lessons || []) {
      const lesson = await Lesson.findOneAndUpdate(
        { unitId: unit._id, order: lessonInput.order },
        {
          $set: {
            title: lessonInput.title,
            description: lessonInput.description || ""
          }
        },
        { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
      );

      for (const exerciseInput of lessonInput.exercises || []) {
        await Exercise.findOneAndUpdate(
          { lessonId: lesson._id, order: exerciseInput.order },
          {
            $set: {
              type: exerciseInput.type,
              prompt: exerciseInput.prompt,
              choices: exerciseInput.choices || [],
              answer: exerciseInput.answer,
              hint: exerciseInput.hint || "",
              xp: exerciseInput.xp || 10,
              audioUrl: exerciseInput.audioUrl || ""
            }
          },
          { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
        );
      }
    }
  }

  console.log("Import complete:", course.title);
  await mongoose.disconnect();
};

main().catch(async (error) => {
  console.error("Import failed:", error.message);
  try {
    await mongoose.disconnect();
  } catch (_error) {
    // no-op
  }
  process.exit(1);
});
