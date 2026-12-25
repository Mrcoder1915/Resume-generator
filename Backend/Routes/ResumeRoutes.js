const express = require("express");
const router = express.Router();
const { list, save, remove } = require("../Controllers/ResumeController");
const { verifyToken } = require("../middlewares/authMiddleware");
const { asyncRoute } = require("../utils/asyncRoute");

router.use(verifyToken);
router.get("/", asyncRoute(list));
router.put("/:id", asyncRoute(save));
router.delete("/:id", asyncRoute(remove));

module.exports = router;
