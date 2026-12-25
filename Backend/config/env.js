const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env"), quiet: true });

const env = process.env;

module.exports = {
    port: Number(env.PORT) || 3001,
    host: env.HOST || "localhost",
    clientOrigin: env.CLIENT_ORIGIN || "http://localhost:5173",
    cookieSecure: env.COOKIE_SECURE !== "false",
    aiRequiresLogin: env.AI_REQUIRES_LOGIN === "true",
    db: {
        host: env.DB_HOST || "localhost",
        port: Number(env.DB_PORT) || 3306,
        user: env.DB_USER || "root",
        password: env.DB_PASSWORD || "",
        database: env.DB_NAME || "resumedb",
    },
};
