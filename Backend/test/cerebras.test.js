// Runs against a fake Cerebras API, so it costs nothing and needs no key.
const test = require("node:test");
const assert = require("node:assert");
const http = require("node:http");

let seen;
let reply = { status: 200, finish: "stop" };

const fake = http.createServer((req, res) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
        seen = { url: req.url, headers: req.headers, body: JSON.parse(body) };
        res.writeHead(reply.status, { "content-type": "application/json" });
        res.end(JSON.stringify({ choices: [{ finish_reason: reply.finish, message: { content: '{"options":["Developer."]}' } }] }));
    });
});

let server;
let base;

test.before(async () => {
    await new Promise((resolve) => fake.listen(0, resolve));
    process.env.CEREBRAS_BASE_URL = `http://localhost:${fake.address().port}`;
    process.env.CEREBRAS_API_KEY = "test-key";
    process.env.CEREBRAS_MODEL = "qwen-3.8-27b";
    process.env.AI_PROVIDER = "cerebras";
    process.env.AI_REQUIRES_LOGIN = "false";
    const app = require("../app");
    server = app.listen(0);
    base = `http://localhost:${server.address().port}/ResumeGenerator/ai`;
});

test.after(() => {
    server.close();
    fake.close();
});

const summary = () => fetch(`${base}/summary`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ resume: "x" }) });

test("asks Cerebras for strict JSON and returns it", async () => {
    const res = await summary();
    assert.strictEqual(res.status, 200);
    assert.deepStrictEqual(await res.json(), { options: ["Developer."] });
    assert.strictEqual(seen.url, "/v1/chat/completions");
    assert.strictEqual(seen.headers.authorization, "Bearer test-key");
    assert.strictEqual(seen.body.response_format.json_schema.strict, true);
});

test("explains cut-off answers and rate limits", async () => {
    reply = { status: 200, finish: "length" };
    assert.strictEqual((await summary()).status, 422);
    reply = { status: 429 };
    assert.strictEqual((await summary()).status, 429);
});
