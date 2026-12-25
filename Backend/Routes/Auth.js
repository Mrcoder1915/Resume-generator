const express = require("express");
const router = express.Router();
const { register, login, refreshingToken, session, logout } = require("../Controllers/AuthController");
const { rateLimit } = require("../middlewares/rateLimit");
const { asyncRoute } = require("../utils/asyncRoute");

const attempts = rateLimit({ max: 10, windowMs: 60_000 });

router.post("/register", attempts, asyncRoute(register));
router.post("/login", attempts, asyncRoute(login));
router.post("/refresh", refreshingToken);
router.get("/session", session);
router.post("/logout", logout);

module.exports = router;
