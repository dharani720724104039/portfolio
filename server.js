require("dotenv").config();
const app = require("./src/app");
const { pool } = require("./src/db");

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    // Verify DB connectivity at startup when credentials are configured.
    if (process.env.DB_HOST) {
      await pool.query("SELECT 1");
      console.log("MySQL connection verified.");
    } else {
      console.log("DB credentials not configured yet. API will return a clear database error.");
    }
    app.listen(PORT, () => console.log(`Portfolio running at http://localhost:${PORT}`));
  } catch (error) {
    console.error("Could not connect to MySQL:", error.message);
    process.exit(1);
  }
}

if (require.main === module) start();
module.exports = app;
