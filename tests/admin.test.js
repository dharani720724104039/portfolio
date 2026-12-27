Object.assign(process.env, { DB_USER: "t", DB_PASSWORD: "t", DB_NAME: "portfolio_test" });
const request = require("supertest"), argon2 = require("argon2"), { execSync } = require("child_process");
const app = require("../src/app"), { pool } = require("../src/db");
const agent = request.agent(app), body = { title: "Demo", description: "Test project" };
let token, id;
beforeAll(async () => {
  execSync("node scripts/migrate.js", { env: process.env });
  await pool.execute("DELETE FROM audit_logs"); await pool.execute("DELETE FROM admin_users");
  await pool.execute("INSERT INTO admin_users (email,password_hash) VALUES (?,?)", ["a@example.com", await argon2.hash("correct-horse-battery")]);
});
afterAll(() => pool.end());
test("blocks anonymous CRUD", async () => {
  for (const r of [request(app).get("/api/admin/projects"), request(app).post("/api/admin/projects").send(body),
    request(app).put("/api/admin/projects/1").send(body), request(app).delete("/api/admin/projects/1")]) expect((await r).status).toBe(401);
});
test("rejects SQL injection at login", async () => {
  expect((await request(app).post("/api/admin/login").send({ email: "' OR 1=1 --", password: "x" })).status).toBe(401);
});
test("logs in with a hardened cookie", async () => {
  const r = await agent.post("/api/admin/login").send({ email: "a@example.com", password: "correct-horse-battery" });
  token = r.body.csrfToken;
  expect(r.headers["set-cookie"][0]).toMatch(/HttpOnly.*SameSite=Strict/);
});
test("requires CSRF token", async () => expect((await agent.post("/api/admin/projects").send(body)).status).toBe(403));
test("rejects javascript: links", async () => expect((await agent.post("/api/admin/projects").set("x-csrf-token", token).send({ ...body, live_url: "javascript:alert(1)" })).status).toBe(400));
test("drafts are hidden, published projects appear, delete works", async () => {
  id = (await agent.post("/api/admin/projects").set("x-csrf-token", token).send(body)).body.id;
  const visible = async () => (await request(app).get("/api/projects")).body.some(p => p.id === id);
  expect(await visible()).toBe(false);
  await agent.put(`/api/admin/projects/${id}`).set("x-csrf-token", token).send({ ...body, published: true }).expect(204);
  expect(await visible()).toBe(true);
  await agent.delete(`/api/admin/projects/${id}`).set("x-csrf-token", token).expect(204);
  expect(await visible()).toBe(false);
});
test("logout invalidates the session", async () => {
  await agent.post("/api/admin/logout").set("x-csrf-token", token).expect(204);
  await agent.get("/api/admin/projects").expect(401);
});
test("rate limits repeated bad logins", async () => {
  let r; for (let i = 0; i < 6; i++) r = await request(app).post("/api/admin/login").send({ email: "a@example.com", password: "bad" });
  expect(r.status).toBe(429);
});
