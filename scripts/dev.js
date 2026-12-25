// Runs the API and the website together. Ctrl+C stops both.
const { spawn } = require("child_process");
const path = require("path");

for (const folder of ["Backend", "Frontend"]) {
    spawn("npm run dev", { cwd: path.join(__dirname, "..", folder), shell: true, stdio: "inherit" });
}
