import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

export const pool = mysql.createPool({
  host: process.env.DB_HOST ?? "localhost",
  port: parseInt(process.env.DB_PORT ?? "3306"),
  user: process.env.DB_USER ?? "root",
  password: process.env.DB_PASSWORD ?? "",
  database: process.env.DB_NAME ?? "meli_wcs",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export async function initDb(): Promise<void> {
  const conn = await pool.getConnection();
  try {
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS sorters (
        id           VARCHAR(36)   NOT NULL,
        sorter_id    VARCHAR(100)  NOT NULL,
        sorter_name  VARCHAR(255)  NOT NULL DEFAULT '',
        constraints  JSON          NOT NULL,
        nodes        JSON          NOT NULL,
        edges        JSON          NOT NULL,
        created_at   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY uq_sorter_id (sorter_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
    console.log("[DB] Table 'sorters' ready.");
  } finally {
    conn.release();
  }
}
