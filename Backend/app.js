const fs = require("fs");
const path = require("path");
const { clientOrigin } = require("./config/env");
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const Auth = require("./Routes/Auth")
const Post = require("./Routes/PostRoutes")
const Ai = require("./Routes/AiRoutes")
const Resumes = require("./Routes/ResumeRoutes")

const app = express();
app.disable("x-powered-by");
app.use((req, res, next) => {
    res.set({ "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY", "Referrer-Policy": "same-origin" });
    next();
});
app.use(express.json({ limit: "200kb" }))
app.use(cookieParser());
app.use(cors({origin: clientOrigin, credentials: true, methods: ["GET", "POST", "PUT", "DELETE"]}))

app.use("/ResumeGenerator/ai", Ai)
app.use("/ResumeGenerator/resumes", Resumes)
app.use("/ResumeGenerator", Auth)
app.use("/ResumeGenerator", Post)
app.use("/ResumeGenerator", (req, res) => res.status(404).json({ message: "Not found" }))

// After `npm run build`, this server also serves the website.
const site = path.join(__dirname, "..", "Frontend", "dist");
if (fs.existsSync(site)) {
    app.use(express.static(site));
    app.get("*", (req, res) => res.sendFile(path.join(site, "index.html")));
}

app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    const offline = err.code === "ECONNREFUSED" || err.code === "ER_BAD_DB_ERROR" || err.code === "ER_NO_SUCH_TABLE";
    console.log("Server error: ", err.message || err.code);
    if (offline) return res.status(503).json({ message: "The database is not ready. Start MySQL and run `npm run setup`." });
    res.status(err.status || 500).json({ message: err.status === 413 ? "That is too large to save." : "Server error" });
});

module.exports = app;
