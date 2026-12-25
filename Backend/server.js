const { host, port } = require("./config/env");
const app = require("./app");
const { provider } = require("./services/ai");

if (!process.env.ACCESS_TOKEN_SECRET || !process.env.REFRESH_TOKEN_SECRET) {
    console.log("Token secrets are missing. Run `npm run setup` first.");
    process.exit(1);
}

app.listen(port, host, () => {
    console.log(`Server is running on http://${host}:${port} (AI: ${provider()})`);
})
