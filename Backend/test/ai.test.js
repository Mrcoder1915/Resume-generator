// Runs the AI routes against a fake Claude API, so it costs nothing and needs no key.
const test = require("node:test");
const assert = require("node:assert");
const http = require("node:http");

let seen;
let reply = { stop_reason: "end_turn", text: JSON.stringify({ bullets: ["Built an API, [40%] faster for [N] users"] }) };

const fake = http.createServer((req, res) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
        seen = { headers: req.headers, body: JSON.parse(body) };
        res.setHeader("content-type", "application/json");
        res.end(JSON.stringify({ id: "msg_test", type: "message", role: "assistant", model: "claude-opus-5-6", stop_reason: reply.stop_reason, content: [{ type: "text", text: reply.text }], usage: { input_tokens: 1, output_tokens: 1 } }));
    });
});

let server;
let base;

test.before(async () => {
    await new Promise((resolve) => fake.listen(0, resolve));
    process.env.ANTHROPIC_BASE_URL = `http://localhost:${fake.address().port}`;
    process.env.ANTHROPIC_API_KEY = "test-key";
    process.env.AI_PROVIDER = "anthropic"; // whatever Backend/.env says
    process.env.AI_REQUIRES_LOGIN = "false";
    const app = require("../app");
    server = app.listen(0);
    base = `http://localhost:${server.address().port}/ResumeGenerator/ai`;
});

test.after(() => {
    server.close();
    fake.close();
});

const post = (path, body) => fetch(`${base}/${path}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

test("sends a structured request and returns the parsed result", async () => {
    const res = await post("bullets", { bullets: "made an api 40% faster" });
    assert.strictEqual(res.status, 200);
    assert.deepStrictEqual(await res.json(), { bullets: ["Built an API, 40% faster for [N] users"] });
    assert.strictEqual(seen.body.model, "claude-opus-5-6");
    assert.strictEqual(seen.body.fallbacks, "default");
    assert.strictEqual(seen.body.output_config.format.type, "json_schema");
    assert.match(seen.headers["anthropic-beta"], /server-side-fallback-2026-07-01/);
});

test("rejects empty input without calling the AI", async () => {
    seen = undefined;
    assert.strictEqual((await post("match", { resume: "x" })).status, 400);
    assert.strictEqual(seen, undefined);
});

test("reports a refusal clearly", async () => {
    reply = { stop_reason: "refusal", text: "" };
    assert.strictEqual((await post("summary", { resume: "x" })).status, 422);
});
