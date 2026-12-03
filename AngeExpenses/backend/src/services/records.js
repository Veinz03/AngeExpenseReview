import { pool } from '../db/pool.js';

const fields = {
  expenses: 'id, date::text, description, category, amount::float8 AS amount',
  incomes: 'id, date::text, source, description, amount::float8 AS amount',
};

const tableNames = {
  expenses: 'expenses',
  incomes: 'incomes',
};

export async function listRecords(type, filters = {}) {
  const table = tableNames[type];
  const conditions = [];
  const values = [];
  const add = (sql, value) => {
    values.push(value);
    conditions.push(sql.replace('?', `$${values.length}`));
  };

  if (filters.from) add('date >= ?::date', filters.from);
  if (filters.to) add('date <= ?::date', filters.to);
  if (filters.category) add('category = ?', filters.category);
  if (filters.source) add('source = ?', filters.source);
  if (filters.search) {
    values.push(`%${filters.search}%`);
    const column = type === 'expenses' ? 'description' : "source || ' ' || description";
    conditions.push(`${column} ILIKE $${values.length}`);
  }

  const order = filters.order === 'oldest' ? 'ASC' : 'DESC';
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const { rows } = await pool.query(
    `SELECT ${fields[type]} FROM ${table} ${where} ORDER BY date ${order}, id ${order}`,
    values,
  );
  return rows;
}

export async function createRecord(type, record) {
  const columns = type === 'expenses'
    ? ['date', 'description', 'category', 'amount']
    : ['date', 'source', 'description', 'amount'];
  const values = columns.map((column) => record[column]);
  const placeholders = values.map((_, index) => `$${index + 1}`).join(', ');
  const { rows } = await pool.query(
    `INSERT INTO ${tableNames[type]} (${columns.join(', ')}) VALUES (${placeholders}) RETURNING ${fields[type]}`,
    values,
  );
  return rows[0];
}

export async function updateRecord(type, id, record) {
  const columns = type === 'expenses'
    ? ['date', 'description', 'category', 'amount']
    : ['date', 'source', 'description', 'amount'];
  const assignments = columns.map((column, index) => `${column} = $${index + 1}`).join(', ');
  const values = columns.map((column) => record[column]);
  values.push(id);
  const { rows } = await pool.query(
    `UPDATE ${tableNames[type]} SET ${assignments} WHERE id = $${values.length} RETURNING ${fields[type]}`,
    values,
  );
  return rows[0] ?? null;
}

export async function deleteRecord(type, id) {
  const { rowCount } = await pool.query(`DELETE FROM ${tableNames[type]} WHERE id = $1`, [id]);
  return rowCount > 0;
}

export async function createExpensesTransaction(expenses) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const saved = [];
    for (const expense of expenses) {
      const { rows } = await client.query(
        `INSERT INTO expenses (date, description, category, amount)
         VALUES ($1, $2, $3, $4)
         RETURNING ${fields.expenses}`,
        [expense.date, expense.description, expense.category, expense.amount],
      );
      saved.push(rows[0]);
    }
    await client.query('COMMIT');
    return saved;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
