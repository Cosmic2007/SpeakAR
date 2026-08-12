const express = require("express");
const router = express.Router();
const { getARObject, recordARLearning } = require("../controllers/arController");

/**
 * POST /api/ar/detect
 * Proxy video frame requests to FastAPI YOLO11l inference service running on port 5001
 */
router.post("/detect", async (req, res) => {
  try {
    const { image, confidenceThreshold } = req.body;

    if (!image) {
      return res.status(400).json({ message: "Image data is required" });
    }

    const yoloRes = await fetch("http://127.0.0.1:5001/detect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        image,
        confidenceThreshold: Number(confidenceThreshold || 0.35)
      })
    });

    if (!yoloRes.ok) {
      const errText = await yoloRes.text().catch(() => "");
      return res.status(yoloRes.status).json({
        message: "YOLO11l inference error",
        error: errText
      });
    }

    const data = await yoloRes.json();
    return res.json(data);
  } catch (error) {
    console.error("YOLO11l detect route proxy error:", error.message);
    return res.status(503).json({
      message: "YOLO11l inference service unavailable. Ensure backend/yolo_service.py is running on port 5001.",
      error: error.message
    });
  }
});

// GET /api/ar/:object -> Lookup vocabulary & translation in MongoDB ar_objects collection
router.get("/:object", getARObject);

// POST /api/ar/learn -> Record learned item with anti-farming XP check
router.post("/learn", recordARLearning);

module.exports = router;
