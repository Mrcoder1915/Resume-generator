const mysql = require("mysql");
const { db } = require("./env");

const pool = mysql.createPool({ ...db, charset: "utf8mb4" });

// pool.query takes a connection and releases it again, even when the query fails.
const query = (sql, params = []) =>
    new Promise((resolve, reject) => {
        pool.query(sql, params, (err, result) => (err ? reject(err) : resolve(result)));
    });

query.close = () => new Promise((resolve) => pool.end(() => resolve()));

module.exports = query;
