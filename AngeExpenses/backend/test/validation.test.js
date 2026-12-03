import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  validateBulkExpenses,
  validateBudget,
  validateExpense,
  validateIncome,
} from '../src/services/validation.js';

process.env.DATABASE_URL ||= 'postgresql://test:test@127.0.0.1:5432/test';
const { pool } = await import('../src/db/pool.js');
const { createExpensesTransaction } = await import('../src/services/records.js');

const validExpense = {
  date: '2026-12-03',
  description: 'Coffee',
  category: 'Food & Drinks',
  amount: '150.00',
};

after(async () => pool.end());

test('validates expense, income, and monthly budget records', () => {
  assert.deepEqual(validateExpense(validExpense), { ...validExpense, amount: 150 });
  assert.deepEqual(validateIncome({
    date: '2026-12-03',
    source: 'Dental Practice',
    description: '',
    amount: 850,
  }), {
    date: '2026-12-03',
    source: 'Dental Practice',
    description: '',
    amount: 850,
  });
  assert.deepEqual(validateBudget({ month: '2026-12', amount: 1200 }), {
    month: '2026-12',
    category: null,
    amount: 1200,
  });
});

test('rejects invalid amounts, impossible dates, and unknown categories', () => {
  assert.throws(() => validateExpense({ ...validExpense, amount: 0 }), /Amount must be greater than zero/);
  assert.throws(() => validateExpense({ ...validExpense, date: '2026-02-30' }), /valid YYYY-MM-DD date/);
  assert.throws(() => validateExpense({ ...validExpense, category: 'Clinic billing' }), /valid expense category/);
  assert.throws(() => validateIncome({ date: '2026-12-03', source: 'Unknown', amount: 5 }), /valid income source/);
  assert.throws(() => validateBudget({ month: '2026-13', amount: 10 }), /YYYY-MM format/);
});

test('validates every bulk row before returning a batch', () => {
  assert.equal(validateBulkExpenses([validExpense, { ...validExpense, description: 'Lunch' }]).length, 2);
  assert.throws(
    () => validateBulkExpenses([validExpense, { ...validExpense, amount: '' }]),
    /Row 2: Amount/,
  );
  assert.throws(() => validateBulkExpenses([]), /between 1 and 200/);
});

test('bulk expense persistence commits once and rolls back the full batch on a row failure', async () => {
  const statements = [];
  let inserted = 0;
  const client = {
    async query(sql) {
      statements.push(sql.startsWith('INSERT') ? 'INSERT' : sql);
      if (sql.startsWith('INSERT')) {
        inserted += 1;
        if (inserted === 2) throw new Error('simulated insert failure');
        return { rows: [{ id: 1 }] };
      }
      return { rows: [] };
    },
    release() {
      statements.push('RELEASE');
    },
  };
  const originalConnect = pool.connect;
  pool.connect = async () => client;
  try {
    await assert.rejects(
      createExpensesTransaction([validExpense, { ...validExpense, description: 'Lunch' }]),
      /simulated insert failure/,
    );
    assert.deepEqual(statements, ['BEGIN', 'INSERT', 'INSERT', 'ROLLBACK', 'RELEASE']);
  } finally {
    pool.connect = originalConnect;
  }
});

test('bulk expense persistence commits successfully as one transaction', async () => {
  const statements = [];
  let id = 0;
  const client = {
    async query(sql) {
      statements.push(sql.startsWith('INSERT') ? 'INSERT' : sql);
      return sql.startsWith('INSERT') ? { rows: [{ id: ++id }] } : { rows: [] };
    },
    release() {
      statements.push('RELEASE');
    },
  };
  const originalConnect = pool.connect;
  pool.connect = async () => client;
  try {
    const saved = await createExpensesTransaction([validExpense, { ...validExpense, description: 'Lunch' }]);
    assert.equal(saved.length, 2);
    assert.deepEqual(statements, ['BEGIN', 'INSERT', 'INSERT', 'COMMIT', 'RELEASE']);
  } finally {
    pool.connect = originalConnect;
  }
});
