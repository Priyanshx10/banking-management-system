export type Account = { accountNumber: string; customerId: number; customerName: string; type: 'SAVINGS' | 'CURRENT'; balance: number | string; active: boolean };
export type Transaction = { id: number; accountNumber: string; type: string; amount: number | string; relatedAccountNumber?: string | null; description?: string | null; createdAt: string };

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1').replace(/\\/$/, '');
const AUTH_KEY = 'northstar.basicAuth';
export const getAuth = () => sessionStorage.getItem(AUTH_KEY);
export const setAuth = (value: string) => sessionStorage.setItem(AUTH_KEY, value);
export const clearAuth = () => sessionStorage.removeItem(AUTH_KEY);

function idempotencyKey() {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : 'idem-' + Date.now() + '-' + Math.random().toString(16).slice(2);
}

export async function api<T>(path: string, options: RequestInit = {}, requiresAuth = true): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');
  if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  if (requiresAuth) {
    const auth = getAuth();
    if (!auth) throw new Error('Please sign in to continue.');
    headers.set('Authorization', 'Basic ' + auth);
  }
  const response = await fetch(API_BASE + path, { ...options, headers });
  if (response.status === 204) return undefined as T;
  const raw = await response.text();
  let data: any = null;
  try { data = raw ? JSON.parse(raw) : null; } catch { data = raw; }
  if (!response.ok) {
    if (response.status === 401) { clearAuth(); window.dispatchEvent(new Event('northstar:unauthorized')); }
    const message = data?.message || data?.error || (typeof data === 'string' ? data : 'Request failed (' + response.status + ').');
    throw new Error(message);
  }
  return data as T;
}

export const bankingApi = {
  register: (payload: { name: string; email: string; password: string }) => api<{ message: string }>('/auth/register', { method: 'POST', body: JSON.stringify(payload) }, false),
  authenticate: async (email: string, password: string) => {
    const encoded = btoa(unescape(encodeURIComponent(email + ':' + password)));
    setAuth(encoded);
    try { await api<Account[]>('/accounts'); } catch (error) { clearAuth(); throw error; }
  },
  accounts: () => api<Account[]>('/accounts'),
  createAccount: (type: 'SAVINGS' | 'CURRENT', openingBalance: number) => api<Account>('/accounts', { method: 'POST', body: JSON.stringify({ type, openingBalance }) }),
  transactions: (accountNumber: string) => api<Transaction[]>('/accounts/' + encodeURIComponent(accountNumber) + '/transactions'),
  deposit: (accountNumber: string, amount: number) => api<Account>('/accounts/' + encodeURIComponent(accountNumber) + '/deposits', { method: 'POST', headers: { 'Idempotency-Key': idempotencyKey() }, body: JSON.stringify({ amount }) }),
  withdraw: (accountNumber: string, amount: number) => api<Account>('/accounts/' + encodeURIComponent(accountNumber) + '/withdrawals', { method: 'POST', headers: { 'Idempotency-Key': idempotencyKey() }, body: JSON.stringify({ amount }) }),
  transfer: (fromAccount: string, toAccount: string, amount: number) => api<void>('/transfers', { method: 'POST', headers: { 'Idempotency-Key': idempotencyKey() }, body: JSON.stringify({ fromAccount, toAccount, amount }) }),
};
