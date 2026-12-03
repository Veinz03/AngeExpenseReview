const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
const normalizedApiUrl = configuredApiUrl?.replace(/\/+$/, '');
const API_URL = normalizedApiUrl
  ? (/\/api$/i.test(normalizedApiUrl) ? normalizedApiUrl : `${normalizedApiUrl}/api`)
  : import.meta.env.DEV ? '/api' : '';

async function request(path, options = {}) {
  if (!API_URL) {
    throw new Error('Finance API is not configured. Set VITE_API_URL to your Express API URL and rebuild the frontend.');
  }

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

  if (response.status === 204) return null;

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    throw new Error('The finance service returned a web page instead of API data. Check that VITE_API_URL points to your Express API service.');
  }

  if (!response.ok) {
    const body = await response.json();
    throw new Error(body.error || `The request failed (${response.status}).`);
  }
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
