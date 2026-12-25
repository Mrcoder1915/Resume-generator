require("../config/env");
const { readToken } = require("../utils/jsonWebToken");

const verifyToken = (req, res, next) => {
    const user = readToken(req.cookies?.accessToken, process.env.ACCESS_TOKEN_SECRET);
    if (!user) return res.status(401).json({ message: "Please sign in." });
    req.user = user;
    next();
};

module.exports = { verifyToken };
