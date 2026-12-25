const express = require("express");
const router = express.Router();

const { checkRole } = require("../middlewares/PostMiddleware");
const { allUser } = require("../Controllers/PostController");
const { verifyToken } = require("../middlewares/authMiddleware");
const { asyncRoute } = require("../utils/asyncRoute");

router.get("/users", verifyToken, checkRole(["Admin"]), asyncRoute(allUser));

module.exports = router;
