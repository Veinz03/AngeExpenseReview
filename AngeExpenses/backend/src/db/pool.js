import pg from 'pg';

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is required. Add your PostgreSQL connection string to .env.');
}

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.PGSSL === 'true' ? { rejectUnauthorized: false } : undefined,
});

export async function initializeDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS expenses (
      id BIGSERIAL PRIMARY KEY,
      date DATE NOT NULL,
      description VARCHAR(140) NOT NULL,
      category VARCHAR(60) NOT NULL,
      amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS expenses_date_idx ON expenses (date DESC);

    CREATE TABLE IF NOT EXISTS incomes (
      id BIGSERIAL PRIMARY KEY,
      date DATE NOT NULL,
      source VARCHAR(60) NOT NULL,
      description VARCHAR(140) NOT NULL DEFAULT '',
      amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS incomes_date_idx ON incomes (date DESC);

    CREATE TABLE IF NOT EXISTS budgets (
      id BIGSERIAL PRIMARY KEY,
      month CHAR(7) NOT NULL,
      category VARCHAR(60),
      amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE UNIQUE INDEX IF NOT EXISTS budgets_month_total_idx
      ON budgets (month) WHERE category IS NULL;
    CREATE UNIQUE INDEX IF NOT EXISTS budgets_month_category_idx
      ON budgets (month, category) WHERE category IS NOT NULL;
  `);
}
