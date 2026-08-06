const express = require("express");
const router = express.Router();
const { getARObject, recordARLearning } = require("../controllers/arController");

// GET /api/ar/:object -> Lookup vocabulary & translation in MongoDB ar_objects collection
router.get("/:object", getARObject);

// POST /api/ar/learn -> Record learned item, award XP & update progress
router.post("/learn", recordARLearning);

module.exports = router;
