const express = require("express");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const path = require("path");
const { pool } = require("./db");
const { validateContact } = require("./validation");

const session = require("express-session");
const MySQLStore = require("express-mysql-session")(session);

const app = express();
const prod = process.env.NODE_ENV === "production";
if (prod && !process.env.SESSION_SECRET) throw new Error("SESSION_SECRET is required.");
if (prod || process.env.RENDER) app.set("trust proxy", Number(process.env.TRUST_PROXY || 1));

app.disable("x-powered-by");
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "https://fonts.googleapis.com", "'unsafe-inline'"],
      fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
      imgSrc: ["'self'", "data:"],
      scriptSrc: ["'self'"],
      connectSrc: ["'self'"],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: []
    }
  }
}));
app.use(express.json({ limit: "12kb" }));

const contactLimiter = rateLimit({
  windowMs: 15 *  60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { success: false, message: "Too many messages. Please try again later." }
});

app.get("/api/health", (_req, res) => {
  res.json({ success: true, message: "Portfolio API is running." });
});

app.post("/api/contact", contactLimiter, async (req, res) => {
  const result = validateContact(req.body);
  if (!result.valid) {
    return res.status(400).json({
      success: false,
      message: "Please correct the highlighted fields.",
      errors: result.errors
    });
  }

  const { name, email, subject, message } = result.data;
  try {
    // Parameterized SQL prevents user input from becoming executable SQL.
    await pool.execute(
      "INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)",
      [name, email, subject, message]
    );
    return res.status(201).json({
      success: true,
      message: "Thank you! Your message has been received."
    });
  } catch (error) {
    console.error("Contact form database error:", error.message);
    return res.status(503).json({
      success: false,
      message: "The contact service is temporarily unavailable. Please email me directly."
    });
  }
});

app.get("/api/projects", async (_req, res, next) => {
  try {
    const [rows] = await pool.query("SELECT id,title,description,tags,github_url,live_url,featured FROM projects WHERE published = TRUE ORDER BY featured DESC, id DESC");
    res.json(rows);
  } catch (error) { next(error); }
});

app.use("/api/admin", session({
  name: "sid",
  secret: process.env.SESSION_SECRET || "local-development-only",
  store: new MySQLStore({ createDatabaseTable: false }, pool),
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, secure: prod, sameSite: "strict", maxAge: 30 * 60 * 1000 }
}), require("./admin"));

app.use(express.static(path.join(__dirname, "..", "public")));

app.use((err, _req, res, _next) => {
  console.error("Unhandled request error:", err.message);
  res.status(500).json({ success: false, message: "Something went wrong." });
});

module.exports = app;
