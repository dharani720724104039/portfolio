const mysql = require("mysql2/promise");

const dbHost = process.env.DB_HOST || "localhost";
const dbPort = Number(process.env.DB_PORT || 3306);
const isLocalHost = ["localhost", "127.0.0.1", "::1"].includes(dbHost.toLowerCase());
const isProduction = process.env.NODE_ENV === "production";

// Enable TLS 1.2+ with certificate verification for TiDB Cloud / remote hosts,
// or when DB_SSL=true / NODE_ENV=production, while keeping localhost working without SSL.
const useSsl =
  process.env.DB_SSL === "true" ||
  (process.env.DB_SSL !== "false" && (!isLocalHost || isProduction));

const pool = mysql.createPool({
  host: dbHost,
  port: dbPort,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "dharani_portfolio",

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: "utf8mb4",
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000,

  ...(useSsl && {
    ssl: {
      minVersion: "TLSv1.2",
      rejectUnauthorized: true
    }
  })
});

function getDbDiagnostics() {
  return {
    host: dbHost,
    port: dbPort,
    database: process.env.DB_NAME || "dharani_portfolio",
    sslEnabled: useSsl,
    rejectUnauthorized: useSsl
  };
}

module.exports = { pool, getDbDiagnostics };
