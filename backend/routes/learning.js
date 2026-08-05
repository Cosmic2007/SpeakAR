const express = require("express");
const jwt = require("jsonwebtoken");

const Course = require("../models/course");
const Language = require("../models/language");
const Unit = require("../models/unit");
const Lesson = require("../models/lesson");
const Exercise = require("../models/exercise");
const ExerciseAttempt = require("../models/exerciseAttempt");
const UserProgress = require("../models/userProgress");
const User = require("../models/user");

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "secretkey";

const startOfLocalDay = (date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());
const dayDiffLocal = (fromDate, toDate) =>
  Math.floor((startOfLocalDay(toDate).getTime() - startOfLocalDay(fromDate).getTime()) / 86400000);

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: "Missing auth token" });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.userId = payload.id;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

const normalizeValue = (value) => String(value || "").trim().toLowerCase();

const isAnswerCorrect = (expected, actual) => {
  if (Array.isArray(expected)) {
    if (!Array.isArray(actual)) {
      return false;
    }
    const expectedSet = expected.map(normalizeValue).sort().join("|");
    const actualSet = actual.map(normalizeValue).sort().join("|");
    return expectedSet === actualSet;
  }
  return normalizeValue(expected) === normalizeValue(actual);
};

const applyXpAndStreak = async (userId, xpAmount) => {
  const user = await User.findById(userId);
  if (!user) {
    return null;
  }

  const now = new Date();
  if (!user.lastStreakAt) {
    user.streak = (user.streak || 0) + 1;
    user.lastStreakAt = now;
  } else {
    const daysSinceLastStreak = dayDiffLocal(new Date(user.lastStreakAt), now);
    if (daysSinceLastStreak === 1) {
      user.streak = (user.streak || 0) + 1;
      user.lastStreakAt = now;
    } else if (daysSinceLastStreak > 1) {
      user.streak = 1;
      user.lastStreakAt = now;
    }
  }

  user.xp = (user.xp || 0) + Math.floor(xpAmount);
  user.level = Math.max(user.level || 1, Math.floor((user.xp || 0) / 100) + 1);
  await user.save();
  return user;
};

router.get("/courses", async (req, res) => {
  try {
    const courses = await Course.find({ isPublished: true })
      .sort({ createdAt: 1 })
      .lean();

    return res.json({ courses });
  } catch (error) {
    console.error("Courses fetch error:", error);
    return res.status(500).json({ message: "Server error" });
  }
});

router.get("/languages", async (req, res) => {
  try {
    const languages = await Language.find({})
      .sort({ name: 1 })
      .lean();

    return res.json({ languages });
  } catch (error) {
    console.error("Languages fetch error:", error);
    return res.status(500).json({ message: "Server error" });
  }
});

router.get("/courses/:id/units", async (req, res) => {
  try {
    const course = await Course.findById(req.params.id).lean();
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    const units = await Unit.find({ courseId: course._id })
      .sort({ order: 1 })
      .lean();

    const unitIds = units.map((unit) => unit._id);
    const lessons = await Lesson.find({ unitId: { $in: unitIds } })
      .sort({ order: 1 })
      .lean();

    const lessonsByUnit = new Map();
    for (const lesson of lessons) {
      const key = String(lesson.unitId);
      const list = lessonsByUnit.get(key) || [];
      list.push(lesson);
      lessonsByUnit.set(key, list);
    }

    const unitsWithLessons = units.map((unit) => ({
      ...unit,
      lessons: lessonsByUnit.get(String(unit._id)) || []
    }));

    return res.json({ course, units: unitsWithLessons });
  } catch (error) {
    console.error("Units fetch error:", error);
    return res.status(500).json({ message: "Server error" });
  }
});

router.get("/lessons/:id", async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.id).lean();
    if (!lesson) {
      return res.status(404).json({ message: "Lesson not found" });
    }

    const exercises = await Exercise.find({ lessonId: lesson._id })
      .sort({ order: 1 })
      .select("-answer")
      .lean();

    return res.json({ lesson, exercises });
  } catch (error) {
    console.error("Lesson fetch error:", error);
    return res.status(500).json({ message: "Server error" });
  }
});

router.post("/exercises/:id/submit", authMiddleware, async (req, res) => {
  try {
    const { answer, timeSpentMs } = req.body || {};
    if (answer === undefined) {
      return res.status(400).json({ message: "answer is required" });
    }

    const exercise = await Exercise.findById(req.params.id).lean();
    if (!exercise) {
      return res.status(404).json({ message: "Exercise not found" });
    }

    const lesson = await Lesson.findById(exercise.lessonId).lean();
    if (!lesson) {
      return res.status(404).json({ message: "Lesson not found for exercise" });
    }

    const unit = await Unit.findById(lesson.unitId).lean();
    if (!unit) {
      return res.status(404).json({ message: "Unit not found for lesson" });
    }

    const isCorrect = isAnswerCorrect(exercise.answer, answer);
    const awardedXp = isCorrect ? Number(exercise.xp || 10) : 0;

    await ExerciseAttempt.create({
      userId: req.userId,
      exerciseId: exercise._id,
      selectedAnswer: answer,
      isCorrect,
      timeSpentMs: Number.isFinite(Number(timeSpentMs)) ? Number(timeSpentMs) : null,
      awardedXp
    });

    await UserProgress.findOneAndUpdate(
      { userId: req.userId, courseId: unit.courseId },
      {
        $set: {
          currentUnitId: unit._id,
          currentLessonId: lesson._id,
          lastExerciseId: exercise._id
        },
        $inc: {
          totalAttempts: 1,
          totalCorrectAnswers: isCorrect ? 1 : 0,
          totalXpAwarded: awardedXp
        }
      },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    );

    if (isCorrect) {
      await applyXpAndStreak(req.userId, awardedXp);
    }

    return res.json({
      isCorrect,
      awardedXp,
      correctAnswer: isCorrect ? undefined : exercise.answer
    });
  } catch (error) {
    console.error("Exercise submit error:", error);
    return res.status(500).json({ message: "Server error" });
  }
});

router.get("/progress/me", authMiddleware, async (req, res) => {
  try {
    const queryCourseId = req.query?.courseId;
    const query = { userId: req.userId };
    if (queryCourseId) {
      query.courseId = queryCourseId;
    }

    let progress = await UserProgress.findOne(query)
      .sort({ updatedAt: -1 })
      .lean();

    if (!progress) {
      return res.json({ progress: null });
    }

    const [course, unit, lesson] = await Promise.all([
      Course.findById(progress.courseId).lean(),
      progress.currentUnitId ? Unit.findById(progress.currentUnitId).lean() : null,
      progress.currentLessonId ? Lesson.findById(progress.currentLessonId).lean() : null
    ]);

    progress = {
      ...progress,
      course,
      currentUnit: unit,
      currentLesson: lesson
    };

    return res.json({ progress });
  } catch (error) {
    console.error("Progress fetch error:", error);
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
