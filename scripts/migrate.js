require("dotenv").config();
const fs = require("fs"), path = require("path"), { pool } = require("../src/db");
(async () => {
  const dir = path.join(__dirname, "../migrations");
  await pool.query("CREATE TABLE IF NOT EXISTS schema_migrations (name VARCHAR(100) PRIMARY KEY)");
  for (const f of fs.readdirSync(dir).sort()) {
    const [done] = await pool.execute("SELECT 1 FROM schema_migrations WHERE name=?", [f]);
    if (done.length) continue;
    for (const sql of fs.readFileSync(path.join(dir, f), "utf8").split(/;\s*$/m).filter(s => s.trim())) await pool.query(sql);
    await pool.execute("INSERT INTO schema_migrations VALUES (?)", [f]);
  }
  await pool.end();
})().catch(e => { console.error(e.message); process.exit(1); });
