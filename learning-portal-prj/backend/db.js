// db.js
import sql from "mssql";
import dotenv from "dotenv";
dotenv.config();

const config = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER,
  database: process.env.DB_DATABASE,
  options: {
    encrypt: false,
    trustServerCertificate: true
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000
  }
};

let poolPromise;

export function getPool() {
  if (!poolPromise) {
    poolPromise = sql.connect(config).then(pool => {
      console.log("✔ Connected to SQL Server");
      return pool;
    }).catch(err => {
      console.error("SQL connection error:", err);
      poolPromise = null;
      throw err;
    });
  }
  return poolPromise;
}

export { sql };
