const fs = require("fs");
const path = require("path");
const mysql = require("mysql");
const { db } = require("../config/env");

const { database, ...server } = db;
const connection = mysql.createConnection({ ...server, multipleStatements: true });
const run = (sql) => new Promise((resolve, reject) => connection.query(sql, (err, rows) => (err ? reject(err) : resolve(rows))));

(async () => {
    try {
        await run(`CREATE DATABASE IF NOT EXISTS ${mysql.escapeId(database)} CHARACTER SET utf8mb4; USE ${mysql.escapeId(database)};`);
        await run(fs.readFileSync(path.join(__dirname, "..", "db", "schema.sql"), "utf8"));
        const columns = (await run("SHOW COLUMNS FROM userdb")).map((c) => c.Field.toLowerCase());
        const missing = ["user_Id", "Email", "Password", "user_name", "Role"].filter((c) => !columns.includes(c.toLowerCase()));
        if (missing.length) throw new Error(`Your existing userdb table is missing: ${missing.join(", ")}`);
        console.log(`Database "${database}" is ready.`);
    } catch (error) {
        console.log(`Database setup failed: ${error.code === "ECONNREFUSED" ? "MySQL is not running (start it in the XAMPP control panel)" : error.message}`);
        process.exitCode = 1;
    } finally {
        connection.end();
    }
})();
