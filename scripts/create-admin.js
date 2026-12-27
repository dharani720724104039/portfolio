require("dotenv").config();
const argon2 = require("argon2"), { pool } = require("../src/db");
(async () => {
  const { ADMIN_EMAIL: email, ADMIN_PASSWORD: pw = "" } = process.env;
  if (!email || pw.length < 12) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (12+ characters).");
  await pool.execute("INSERT INTO admin_users (email, password_hash) VALUES (?, ?)", [email.toLowerCase(), await argon2.hash(pw)]);
  console.log("Admin created."); await pool.end();
})().catch(e => { console.error(e.message); process.exit(1); });
