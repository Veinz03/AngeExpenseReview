import { pool } from '../db/pool.js';

export async function getDashboard(month) {
  const [incomeResult, expenseResult, budgetResult, balanceResult, trendResult] = await Promise.all([
    pool.query(
      'SELECT COALESCE(SUM(amount), 0)::float8 AS total FROM incomes WHERE date >= $1::date AND date < ($1::date + INTERVAL \'1 month\')',
      [`${month}-01`],
    ),
    pool.query(
      'SELECT COALESCE(SUM(amount), 0)::float8 AS total, COUNT(*)::int AS count FROM expenses WHERE date >= $1::date AND date < ($1::date + INTERVAL \'1 month\')',
      [`${month}-01`],
    ),
    pool.query('SELECT COALESCE(SUM(amount), 0)::float8 AS total FROM budgets WHERE month = $1 AND category IS NULL', [month]),
    pool.query(
      `SELECT
         (SELECT COALESCE(SUM(amount), 0) FROM incomes) -
         (SELECT COALESCE(SUM(amount), 0) FROM expenses) AS balance`,
    ),
    pool.query(
      `SELECT TO_CHAR(month_start, 'Mon') AS label, TO_CHAR(month_start, 'YYYY-MM') AS month,
              COALESCE(SUM(e.amount), 0)::float8 AS expenses
       FROM generate_series(
         date_trunc('month', $1::date) - INTERVAL '5 months',
         date_trunc('month', $1::date),
         INTERVAL '1 month'
       ) AS months(month_start)
       LEFT JOIN expenses e ON e.date >= month_start AND e.date < month_start + INTERVAL '1 month'
       GROUP BY month_start ORDER BY month_start`,
      [`${month}-01`],
    ),
  ]);
  const income = incomeResult.rows[0].total;
  const expenses = expenseResult.rows[0].total;
  const budget = budgetResult.rows[0].total;
  return {
    month,
    balance: Number(balanceResult.rows[0].balance),
    income,
    expenses,
    budget,
    remaining: budget ? budget - expenses : null,
    expenseCount: expenseResult.rows[0].count,
    trend: trendResult.rows,
  };
}

export async function getBudgets(month) {
  const { rows } = await pool.query(
    `SELECT b.id, b.month, b.category, b.amount::float8 AS amount,
            COALESCE(SUM(e.amount), 0)::float8 AS spent
     FROM budgets b
     LEFT JOIN expenses e ON e.date >= (b.month || '-01')::date
       AND e.date < ((b.month || '-01')::date + INTERVAL '1 month')
       AND (b.category IS NULL OR e.category = b.category)
     WHERE b.month = $1
     GROUP BY b.id ORDER BY b.category NULLS FIRST, b.id`,
    [month],
  );
  return rows;
}

export async function saveBudget(budget) {
  const conflict = budget.category === null
    ? '(month) WHERE category IS NULL'
    : '(month, category) WHERE category IS NOT NULL';
  const { rows } = await pool.query(
    `INSERT INTO budgets (month, category, amount)
     VALUES ($1, $2, $3)
     ON CONFLICT ${conflict}
     DO UPDATE SET amount = EXCLUDED.amount, updated_at = NOW()
     RETURNING id, month, category, amount::float8 AS amount`,
    [budget.month, budget.category, budget.amount],
  );
  return rows[0];
}

export async function removeBudget(id) {
  const { rowCount } = await pool.query('DELETE FROM budgets WHERE id = $1', [id]);
  return rowCount > 0;
}

export async function getReport(month) {
  const [totalsResult, categoriesResult, daysResult, monthlyResult, historyResult] = await Promise.all([
    pool.query(
      `SELECT (SELECT COALESCE(SUM(amount), 0) FROM incomes WHERE date >= $1::date AND date < ($1::date + INTERVAL '1 month'))::float8 AS income,
              (SELECT COALESCE(SUM(amount), 0) FROM expenses WHERE date >= $1::date AND date < ($1::date + INTERVAL '1 month'))::float8 AS expenses`,
      [`${month}-01`],
    ),
    pool.query(
      `SELECT category, SUM(amount)::float8 AS amount
       FROM expenses WHERE date >= $1::date AND date < ($1::date + INTERVAL '1 month')
       GROUP BY category ORDER BY amount DESC`,
      [`${month}-01`],
    ),
    pool.query(
      `SELECT TO_CHAR(day, 'DD') AS label, day::date::text AS date, COALESCE(SUM(e.amount), 0)::float8 AS amount
       FROM generate_series($1::date, ($1::date + INTERVAL '1 month' - INTERVAL '1 day')::date, INTERVAL '1 day') AS days(day)
       LEFT JOIN expenses e ON e.date = day::date
       GROUP BY day ORDER BY day`,
      [`${month}-01`],
    ),
    pool.query(
      `SELECT TO_CHAR(month_start, 'Mon') AS label, TO_CHAR(month_start, 'YYYY-MM') AS month,
              COALESCE(i.amount, 0)::float8 AS income,
              COALESCE(e.amount, 0)::float8 AS expenses
       FROM generate_series(
         date_trunc('month', $1::date) - INTERVAL '5 months',
         date_trunc('month', $1::date),
         INTERVAL '1 month'
       ) AS months(month_start)
       LEFT JOIN LATERAL (
         SELECT SUM(amount) AS amount FROM incomes
         WHERE date >= month_start AND date < month_start + INTERVAL '1 month'
       ) i ON TRUE
       LEFT JOIN LATERAL (
         SELECT SUM(amount) AS amount FROM expenses
         WHERE date >= month_start AND date < month_start + INTERVAL '1 month'
       ) e ON TRUE
       ORDER BY month_start`,
      [`${month}-01`],
    ),
    pool.query(
      `SELECT id, date::text, description, category, amount::float8 AS amount
       FROM expenses WHERE date >= $1::date AND date < ($1::date + INTERVAL '1 month')
       ORDER BY date DESC, id DESC LIMIT 100`,
      [`${month}-01`],
    ),
  ]);
  const totals = totalsResult.rows[0];
  return {
    month,
    income: totals.income,
    expenses: totals.expenses,
    savings: totals.income - totals.expenses,
    categories: categoriesResult.rows,
    daily: daysResult.rows,
    monthly: monthlyResult.rows,
    highestCategory: categoriesResult.rows[0]?.category ?? null,
    history: historyResult.rows,
  };
}
