const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

async function init() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS citas (
      id        SERIAL PRIMARY KEY,
      nombre    VARCHAR(255) NOT NULL,
      email     VARCHAR(255) NOT NULL,
      telefono  VARCHAR(30)  NOT NULL,
      servicio  VARCHAR(100) NOT NULL,
      fecha     DATE         NOT NULL,
      mensaje   TEXT,
      creado_en TIMESTAMPTZ  DEFAULT NOW()
    )
  `);
}

module.exports = { pool, init };
