const express = require("express"), crypto = require("crypto"), argon2 = require("argon2"), rateLimit = require("express-rate-limit");
const { pool } = require("./db");
const router = express.Router();
const wrap = fn => (req, res, next) => fn(req, res, next).catch(next);
const loginLimit = rateLimit({ windowMs: 9e5, limit: 5, skipSuccessfulRequests: true });
const url = v => !v || (typeof v === "string" && v.length <= 300 && /^https:\/\/\S+$/.test(v));
function project(b = {}) {
  const ok = typeof b.title === "string" && b.title.trim() && b.title.length <= 120 &&
    typeof b.description === "string" && b.description.trim() && b.description.length <= 3000 &&
    typeof (b.tags ?? "") === "string" && (b.tags ?? "").length <= 300 && url(b.github_url) && url(b.live_url);
  return ok && [b.title.trim(), b.description.trim(), b.tags || "", b.github_url || null, b.live_url || null, b.featured === true, b.published === true];
}
const audit = (req, action, id) => pool.execute("INSERT INTO audit_logs (admin_id, action, target_id) VALUES (?,?,?)", [req.session.adminId, action, id]);

router.post("/login", loginLimit, wrap(async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || typeof password !== "string" || password.length > 200) return res.status(400).json({ message: "Invalid input." });
  const [[user]] = await pool.execute("SELECT * FROM admin_users WHERE email = ?", [email.toLowerCase()]);
  if (!user || !(await argon2.verify(user.password_hash, password))) return res.status(401).json({ message: "Wrong email or password." });
  req.session.regenerate(err => {
    if (err) return res.status(500).json({ message: "Login failed." });
    req.session.adminId = user.id;
    req.session.csrf = crypto.randomBytes(32).toString("hex");
    res.json({ csrfToken: req.session.csrf });
  });
}));
// Everything below requires a session; writes also require the CSRF token.
router.use((req, res, next) => {
  if (!req.session.adminId) return res.status(401).json({ message: "Login required." });
  if (req.method !== "GET" && req.get("x-csrf-token") !== req.session.csrf) return res.status(403).json({ message: "Invalid CSRF token." });
  next();
});
router.post("/logout", (req, res, next) => req.session.destroy(e => e ? next(e) : res.clearCookie("sid").status(204).end()));
router.get("/session", (req, res) => res.json({ csrfToken: req.session.csrf }));
router.get("/messages", wrap(async (_req, res) => res.json((await pool.query("SELECT * FROM contact_messages ORDER BY id DESC LIMIT 100"))[0])));
router.delete("/messages/:id", wrap(async (req, res) => {
  const [r] = await pool.execute("DELETE FROM contact_messages WHERE id=?", [req.params.id]);
  if (!r.affectedRows) return res.status(404).end();
  await audit(req, "message.delete", req.params.id); res.status(204).end();
}));
router.get("/projects", wrap(async (_req, res) => res.json((await pool.query("SELECT * FROM projects ORDER BY id DESC"))[0])));
router.post("/projects", wrap(async (req, res) => {
  const values = project(req.body);
  if (!values) return res.status(400).json({ message: "Invalid project." });
  const [r] = await pool.execute("INSERT INTO projects (title,description,tags,github_url,live_url,featured,published) VALUES (?,?,?,?,?,?,?)", values);
  await audit(req, "project.create", r.insertId);
  res.status(201).json({ id: r.insertId });
}));
router.route("/projects/:id")
  .put(wrap(async (req, res) => {
    const values = project(req.body);
    if (!values) return res.status(400).json({ message: "Invalid project." });
    const [r] = await pool.execute("UPDATE projects SET title=?,description=?,tags=?,github_url=?,live_url=?,featured=?,published=? WHERE id=?", [...values, req.params.id]);
    if (!r.affectedRows) return res.status(404).end();
    await audit(req, "project.update", req.params.id); res.status(204).end();
  }))
  .delete(wrap(async (req, res) => {
    const [r] = await pool.execute("DELETE FROM projects WHERE id=?", [req.params.id]);
    if (!r.affectedRows) return res.status(404).end();
    await audit(req, "project.delete", req.params.id); res.status(204).end();
  }));
module.exports = router;
