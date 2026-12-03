const API_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error('Could not reach the finance service. Check your connection and try again.');
  }

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || `The request failed (${response.status}).`);
  }
  if (response.status === 204) return null;
  return response.json();
}

const json = (body) => JSON.stringify(body);

export const api = {
  health: () => request('/health'),
  dashboard: (month) => request(`/dashboard?month=${encodeURIComponent(month)}`),
  expenses: (params = {}) => request(`/expenses?${new URLSearchParams(params)}`),
  createExpense: (record) => request('/expenses', { method: 'POST', body: json(record) }),
  updateExpense: (id, record) => request(`/expenses/${id}`, { method: 'PUT', body: json(record) }),
  deleteExpense: (id) => request(`/expenses/${id}`, { method: 'DELETE' }),
  createExpensesBulk: (expenses) => request('/expenses/bulk', { method: 'POST', body: json({ expenses }) }),
  incomes: (params = {}) => request(`/incomes?${new URLSearchParams(params)}`),
  createIncome: (record) => request('/incomes', { method: 'POST', body: json(record) }),
  updateIncome: (id, record) => request(`/incomes/${id}`, { method: 'PUT', body: json(record) }),
  deleteIncome: (id) => request(`/incomes/${id}`, { method: 'DELETE' }),
  budgets: (month) => request(`/budgets?month=${encodeURIComponent(month)}`),
  saveBudget: (budget) => request('/budgets', { method: 'PUT', body: json(budget) }),
  deleteBudget: (id) => request(`/budgets/${id}`, { method: 'DELETE' }),
  report: (month) => request(`/reports?month=${encodeURIComponent(month)}`),
};
