require("dotenv").config();
const app = require("./src/app");
const { pool, getDbDiagnostics } = require("./src/db");

const PORT = Number(process.env.PORT || 3000);
const HOST = "0.0.0.0";

async function start() {
  const diag = getDbDiagnostics();
  console.log(
    `DB config: host=${diag.host} port=${diag.port} db=${diag.database} ssl=${diag.sslEnabled}`
  );

  // Start the HTTP server first so Render health checks and static pages stay responsive
  // even if the database experiences a transient cold-start delay.
  app.listen(PORT, HOST, () => {
    console.log(`Portfolio running at http://${HOST}:${PORT}`);
  });

  if (process.env.DB_HOST) {
    try {
      await pool.query("SELECT 1");
      console.log("MySQL connection verified.");
    } catch (error) {
      console.error("Initial MySQL check failed (will retry on demand):", error.message);
    }
  } else {
    console.log("DB credentials not configured yet. API will return a clear database error.");
  }
}

if (require.main === module) start();
module.exports = app;
