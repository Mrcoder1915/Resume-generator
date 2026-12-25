// Uses its own throwaway database (plainfit_test). Skipped when MySQL is not running.
const test = require("node:test");
const assert = require("node:assert");
const { execFileSync } = require("node:child_process");
const path = require("node:path");

process.env.DB_NAME = "plainfit_test";
process.env.ACCESS_TOKEN_SECRET = "test-access";
process.env.REFRESH_TOKEN_SECRET = "test-refresh";

let ready = true;
try {
    execFileSync(process.execPath, [path.join(__dirname, "..", "scripts", "setup-db.js")], { env: process.env, stdio: "pipe" });
} catch {
    ready = false;
}

test("accounts and resume sync", { skip: !ready && "MySQL is not running" }, async (t) => {
    const app = require("../app");
    const connection = require("../config/connection");
    const server = app.listen(0);
    const base = `http://localhost:${server.address().port}/ResumeGenerator`;
    t.after(async () => {
        await connection("DROP DATABASE plainfit_test");
        await connection.close();
        server.close();
    });

    const call = async (method, url, body, cookie) => {
        const res = await fetch(base + url, { method, headers: { "content-type": "application/json", ...(cookie && { cookie }) }, body: body && JSON.stringify(body) });
        const cookies = res.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
        return { status: res.status, data: await res.json(), cookies };
    };
    const account = { email: "a@example.com", password: "password123", userName: "A", role: "Admin" };

    const first = await call("POST", "/register", account);
    assert.strictEqual(first.status, 201);
    assert.strictEqual(first.data.user.Role, "User", "a client cannot make itself Admin");
    assert.strictEqual((await call("POST", "/register", account)).status, 409);
    assert.strictEqual((await call("POST", "/login", { ...account, password: "wrong-password" })).status, 401);

    const { cookies } = await call("POST", "/login", account);
    const refreshOnly = cookies.split("; ").find((c) => c.startsWith("refreshToken="));
    assert.strictEqual((await call("GET", "/session", null, refreshOnly)).data.user.userName, "A");
    assert.strictEqual((await call("GET", "/users", null, cookies)).status, 403);
    assert.strictEqual((await call("GET", "/resumes")).status, 401);

    const resume = { id: "abc123", title: "Niño résumé 🚀", personal: {}, updatedAt: 2000 };
    assert.strictEqual((await call("PUT", "/resumes/abc123", resume, cookies)).status, 200);
    await call("PUT", "/resumes/abc123", { ...resume, title: "stale", updatedAt: 1000 }, cookies);
    assert.strictEqual((await call("GET", "/resumes", null, cookies)).data.resumes[0].title, resume.title);

    const other = await call("POST", "/register", { ...account, email: "b@example.com" });
    assert.strictEqual((await call("GET", "/resumes", null, other.cookies)).data.resumes.length, 0);

    await call("DELETE", "/resumes/abc123", null, cookies);
    const after = (await call("GET", "/resumes", null, cookies)).data;
    assert.strictEqual(after.resumes.length, 0);
    assert.strictEqual(after.deleted[0].id, "abc123");

    // More queries than the pool holds, to prove connections are released.
    for (let i = 0; i < 25; i++) assert.strictEqual((await call("GET", "/resumes", null, cookies)).status, 200);
});
