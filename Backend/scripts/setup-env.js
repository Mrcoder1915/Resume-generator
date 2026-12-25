// Creates Backend/.env with random token secrets. Never overwrites an existing file.
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const root = path.join(__dirname, "..");
const target = path.join(root, ".env");

if (fs.existsSync(target)) {
    console.log("Backend/.env already exists, left unchanged.");
} else {
    const secret = () => crypto.randomBytes(48).toString("hex");
    const text = fs.readFileSync(path.join(root, ".env.example"), "utf8")
        .replace("ACCESS_TOKEN_SECRET=", `ACCESS_TOKEN_SECRET=${secret()}`)
        .replace("REFRESH_TOKEN_SECRET=", `REFRESH_TOKEN_SECRET=${secret()}`);
    fs.writeFileSync(target, text);
    console.log("Created Backend/.env");
}
