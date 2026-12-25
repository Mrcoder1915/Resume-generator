require("../config/env");
const jwt = require("jsonwebtoken")
const { cookieSecure } = require("../config/env");

const generateAccessToken = ({ id, userName, Role }) =>
    jwt.sign({ id, userName, Role }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: "15m" });

const generateRefreshToken = ({ id, userName, Role }) =>
    jwt.sign({ id, userName, Role }, process.env.REFRESH_TOKEN_SECRET, { expiresIn: "7d" });

const cookieOptions = { httpOnly: true, secure: cookieSecure, sameSite: "strict" };
const ACCESS_AGE = 15 * 60 * 1000;
const REFRESH_AGE = 7 * 24 * 60 * 60 * 1000;

const setAccessCookie = (res, user) =>
    res.cookie("accessToken", generateAccessToken(user), { ...cookieOptions, maxAge: ACCESS_AGE });

const setSessionCookies = (res, user) => {
    setAccessCookie(res, user);
    res.cookie("refreshToken", generateRefreshToken(user), { ...cookieOptions, maxAge: REFRESH_AGE });
};

const readToken = (token, secret) => {
    try {
        return token ? jwt.verify(token, secret) : null;
    } catch {
        return null;
    }
};

module.exports = { setAccessCookie, setSessionCookies, readToken, cookieOptions };
