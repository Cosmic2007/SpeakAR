const ARObject = require("../models/ARObject");
const User = require("../models/user");
const { normalizeLanguageKey, getObjectTranslation } = require("../services/translationService");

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
        $or: [{ imageLabel: new RegExp(rawObject, "i") }, { objectName: new RegExp(rawObject, "i") }]
      });
    }

    const translatedWord = arData?.translations?.[targetLang] || getObjectTranslation(rawObject, targetLang);

    const responseCard = {
      objectName: arData?.objectName || rawObject.charAt(0).toUpperCase() + rawObject.slice(1),
      category: arData?.category || "Everyday Objects",
      targetLanguage: targetLang,
      translation: translatedWord,
      ipa: arData?.ipa || `/${rawObject.toLowerCase()}/`,
      pronunciation: arData?.pronunciation || translatedWord,
      difficulty: arData?.difficulty || "A1",
      xp: arData?.xp || 20,
      exampleSentence: arData?.exampleSentence || `This is a ${rawObject.toLowerCase()}.`,
      audioFile: arData?.audioFile || `audio_${targetLang}_${rawObject.toLowerCase()}.mp3`,
      imageLabel: arData?.imageLabel || rawObject.toLowerCase(),
      confidenceThreshold: arData?.confidenceThreshold || 0.65,
      boundingBoxColor: arData?.boundingBoxColor || "#4CAF50"
    };

    return res.json({ success: true, data: responseCard });
  } catch (error) {
    console.error("Error fetching AR object:", error);
    return res.status(500).json({ message: "Internal server error fetching AR object data." });
  }
};

/**
 * POST /api/ar/learn
 * Record learned AR vocabulary item, award XP, and save progress history
 */
const recordARLearning = async (req, res) => {
  try {
    const { objectName, targetLanguage, xpEarned = 20 } = req.body;
    const userId = req.user?.id || req.user?._id;

    if (!objectName) {
      return res.status(400).json({ message: "objectName is required." });
    }

    let updatedUser = null;
    if (userId) {
      const user = await User.findById(userId);
      if (user) {
        user.totalXP = (user.streak || 0) + Number(xpEarned);
        user.currentXP = (user.currentXP || 0) + Number(xpEarned);
        const nextLevelXP = user.xpToNextLevel || 100;
        if (user.currentXP >= nextLevelXP) {
          user.level = (user.level || 1) + 1;
          user.currentXP = user.currentXP % nextLevelXP;
        }
        await user.save();
        updatedUser = user;
      }
    }

    return res.json({
      success: true,
      message: `Successfully learned '${objectName}'!`,
      xpEarned: Number(xpEarned),
      user: updatedUser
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
