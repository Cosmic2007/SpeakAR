const ARObject = require("../models/ARObject");
const User = require("../models/user");
const ARLearningEvent = require("../models/ARLearningEvent");
const { normalizeLanguageKey, getObjectTranslation, buildLocalizedExample } = require("../services/translationService");

/**
 * GET /api/ar/:object
 * Retrieve vocabulary & translation data for detected object
 */
const getARObject = async (req, res) => {
  try {
    const rawObject = String(req.params.object || "").trim();
    const targetLang = normalizeLanguageKey(req.query.targetLanguage || req.query.lang || "spanish");

    if (!rawObject) {
      return res.status(400).json({ message: "Object parameter is required." });
    }

    // Search MongoDB by imageLabel or objectName (case-insensitive)
    const regex = new RegExp(`^${rawObject}$`, "i");
    let arData = await ARObject.findOne({
      $or: [{ imageLabel: regex }, { objectName: regex }]
    });

    if (!arData) {
      // Partial search fallback
      arData = await ARObject.findOne({
        $or: [{ imageLabel: new RegExp(`^${rawObject}`, "i") }, { objectName: new RegExp(`^${rawObject}`, "i") }]
      });
    }

    // Filter out dummy placeholder data from db
    const dbTranslation = arData?.translations?.[targetLang];
    const isDummyTranslation = !dbTranslation || /^Objet\s+\d+/i.test(dbTranslation) || dbTranslation.includes("(");
    const translatedWord = isDummyTranslation ? getObjectTranslation(rawObject, targetLang) : dbTranslation;

    const dbExample = arData?.exampleSentence;
    const isDummyExample = !dbExample || /Point camera to detect/i.test(dbExample);
    const exampleSentence = isDummyExample ? buildLocalizedExample(translatedWord, targetLang) : dbExample;

    const responseCard = {
      objectName: rawObject.charAt(0).toUpperCase() + rawObject.slice(1),
      category: arData?.category && !arData.category.includes("Home") ? arData.category : "Everyday Objects",
      targetLanguage: targetLang,
      translation: translatedWord,
      ipa: `/${rawObject.toLowerCase()}/`,
      pronunciation: translatedWord,
      difficulty: "A1",
      xp: 20,
      exampleSentence: exampleSentence,
      audioFile: `audio_${targetLang}_${rawObject.toLowerCase()}.mp3`,
      imageLabel: rawObject.toLowerCase(),
      confidenceThreshold: 0.60,
      boundingBoxColor: "#4CAF50"
    };

    return res.json({ success: true, data: responseCard });
  } catch (error) {
    console.error("Error fetching AR object:", error);
    return res.status(500).json({ message: "Internal server error fetching AR object data." });
  }
};

/**
 * POST /api/ar/learn
 * Record learned AR vocabulary item, award XP, and save progress history with Anti-Farming
 */
const recordARLearning = async (req, res) => {
  try {
    const { objectName, targetLanguage, xpEarned = 20, confidence = 0.85, userId: bodyUserId } = req.body;
    const userId = req.user?.id || req.user?._id || req.userId || bodyUserId;

    if (!objectName) {
      return res.status(400).json({ message: "objectName is required." });
    }

    const cleanObject = String(objectName).trim().toLowerCase();
    const cleanLang = normalizeLanguageKey(targetLanguage);

    let finalXp = Number(xpEarned);
    let alreadyLearned = false;

    if (userId) {
      // Anti-Farming XP Check: prevent duplicate XP farming for same user + object + language
      const existingEvent = await ARLearningEvent.findOne({
        userId,
        objectClass: cleanObject,
        targetLanguage: cleanLang
      });

      if (existingEvent) {
        alreadyLearned = true;
        finalXp = 0;
      } else {
        // Record new learning event
        await ARLearningEvent.create({
          userId,
          objectClass: cleanObject,
          targetLanguage: cleanLang,
          translatedWord: getObjectTranslation(cleanObject, cleanLang),
          confidence: Number(confidence),
          xpAwarded: finalXp,
          source: "AR"
        });
      }

      // Update User XP only if first time learned
      const user = await User.findById(userId);
      if (user && finalXp > 0) {
        user.totalXP = (user.totalXP || 0) + finalXp;
        user.currentXP = (user.currentXP || 0) + finalXp;
        const nextLevelXP = user.xpToNextLevel || 100;
        if (user.currentXP >= nextLevelXP) {
          user.level = (user.level || 1) + 1;
          user.currentXP = user.currentXP % nextLevelXP;
        }
        await user.save();
      }
    }

    return res.json({
      success: true,
      message: alreadyLearned
        ? `'${objectName}' was already learned previously.`
        : `Successfully learned '${objectName}'!`,
      xpEarned: finalXp,
      alreadyLearned
    });
  } catch (error) {
    console.error("Error recording AR learning:", error);
    return res.status(500).json({ message: "Internal server error saving AR progress." });
  }
};

module.exports = {
  getARObject,
  recordARLearning
};
