const express = require("express");
const router = express.Router();
const { summary, bullets, match, importResume } = require("../Controllers/AiController");
const { rateLimit } = require("../middlewares/rateLimit");
const { verifyToken } = require("../middlewares/authMiddleware");
const { aiRequiresLogin } = require("../config/env");

router.use(rateLimit({ max: 20, windowMs: 60_000 }));
if (aiRequiresLogin) router.use(verifyToken);
router.post("/summary", summary);
router.post("/bullets", bullets);
router.post("/match", match);
router.post("/import", importResume);

module.exports = router;
