const bcrypt = require("bcryptjs");
const connection = require("../config/connection");
const { setAccessCookie, setSessionCookies, readToken, cookieOptions } = require("../utils/jsonWebToken");

const publicUser = ({ id, userName, Role }) => ({ id, userName, Role });
const clean = (value) => (typeof value === "string" ? value.trim() : "");

const register = async (req, res) => {
    const email = clean(req.body?.email).toLowerCase();
    const userName = clean(req.body?.userName);
    const password = typeof req.body?.password === "string" ? req.body.password : "";

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 190) return res.status(400).json({ message: "Enter a valid email." });
    if (!userName || userName.length > 100) return res.status(400).json({ message: "Enter your name." });
    // bcrypt only reads the first 72 bytes.
    if (password.length < 8 || Buffer.byteLength(password) > 72) return res.status(400).json({ message: "Use a password of 8 to 72 characters." });

    const existing = await connection("SELECT user_Id FROM userdb WHERE Email = ?", [email]);
    if (existing.length) return res.status(409).json({ message: "That email is already registered. Sign in instead." });

    const role = "User"; // never trust a client-supplied role
    const hash = await bcrypt.hash(password, 10);
    const result = await connection("INSERT INTO userdb (Email, Password, user_name, Role) VALUES (?,?,?,?)", [email, hash, userName, role]);

    const user = { id: result.insertId, userName, Role: role };
    setSessionCookies(res, user);
    res.status(201).json({ user: publicUser(user) });
};

const login = async (req, res) => {
    const email = clean(req.body?.email).toLowerCase();
    const password = typeof req.body?.password === "string" ? req.body.password : "";

    const [row] = await connection("SELECT * FROM userdb WHERE Email = ?", [email]);
    // Same answer for unknown email and wrong password.
    if (!row || !(await bcrypt.compare(password, row.Password))) return res.status(401).json({ message: "Wrong email or password." });

    const user = { id: row.user_Id, userName: row.user_name, Role: row.Role };
    setSessionCookies(res, user);
    res.json({ user: publicUser(user) });
};

const refreshUser = (req, res) => {
    const user = readToken(req.cookies?.refreshToken, process.env.REFRESH_TOKEN_SECRET);
    if (user) setAccessCookie(res, user);
    return user;
};

const refreshingToken = (req, res) => {
    if (!refreshUser(req, res)) return res.status(401).json({ message: "Please sign in again." });
    res.status(201).json({ message: "Access token created" });
};

// Who is signed in, if anyone. Always 200 so guests do not see errors.
const session = (req, res) => {
    const user = readToken(req.cookies?.accessToken, process.env.ACCESS_TOKEN_SECRET) || refreshUser(req, res);
    res.json({ user: user ? publicUser(user) : null });
};

const logout = (req, res) => {
    res.clearCookie("accessToken", cookieOptions);
    res.clearCookie("refreshToken", cookieOptions);
    res.json({ message: "Signed out" });
};

module.exports = { register, login, refreshingToken, session, logout };
