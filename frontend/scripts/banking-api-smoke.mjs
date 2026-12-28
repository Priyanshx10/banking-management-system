const base = (process.env.API_BASE_URL || process.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1').replace(/\\/$/, '');
const password = process.env.SMOKE_TEST_PASSWORD || 'LocalSmokeTest-Only-Change-This-2026!';
const email = process.env.SMOKE_TEST_EMAIL || `banking-smoke+${Date.now()}@example.invalid`;
const name = 'Banking API Smoke Test';
const auth = 'Basic ' + Buffer.from(email + ':' + password).toString('base64');

async function request(path, { method = 'GET', body, authenticated = true, idempotency = false } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (authenticated) headers.Authorization = auth;
  if (idempotency) headers['Idempotency-Key'] = crypto.randomUUID();
  const response = await fetch(base + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const raw = await response.text();
  let data = null;
  try { data = raw ? JSON.parse(raw) : null; } catch { data = raw; }
  if (!response.ok) throw new Error(`${method} ${path} returned ${response.status}: ${data?.message || data?.error || raw || 'no response body'}`);
  return data;
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}
function balance(account) { return Number(account?.balance); }

async function main() {
  console.log(`Banking API smoke test: ${base}`);
  const registration = await request('/auth/register', {
    method: 'POST', authenticated: false,
    body: { name, email, password },
  });
  console.log('PASS customer registration');

  const unauthenticated = await fetch(base + '/accounts');
  assert(unauthenticated.status === 401, `Expected unauthenticated GET /accounts to return 401, got ${unauthenticated.status}`);
  console.log('PASS protected endpoint rejects anonymous requests');

  const first = await request('/accounts', { method: 'POST', body: { type: 'SAVINGS', openingBalance: 1000 } });
  assert(first?.accountNumber, 'Create-account response did not include accountNumber');
  assert(balance(first) === 1000, 'Opening balance did not match expected 1000');
  console.log('PASS create first savings account');

  const second = await request('/accounts', { method: 'POST', body: { type: 'SAVINGS', openingBalance: 0 } });
  assert(second?.accountNumber && second.accountNumber !== first.accountNumber, 'Second account was not created');
  console.log('PASS create second savings account');

  const deposited = await request(`/accounts/${encodeURIComponent(first.accountNumber)}/deposits`, {
    method: 'POST', body: { amount: 250 }, idempotency: true,
  });
  assert(balance(deposited) === 1250, 'Deposit balance did not equal 1250');
  console.log('PASS deposit and balance update');

  const withdrawn = await request(`/accounts/${encodeURIComponent(first.accountNumber)}/withdrawals`, {
    method: 'POST', body: { amount: 50 }, idempotency: true,
  });
  assert(balance(withdrawn) === 1200, 'Withdrawal balance did not equal 1200');
  console.log('PASS withdrawal and balance update');

  await request('/transfers', {
    method: 'POST',
    body: { fromAccount: first.accountNumber, toAccount: second.accountNumber, amount: 200 },
    idempotency: true,
  });
  const accounts = await request('/accounts');
  const from = accounts.find(a => a.accountNumber === first.accountNumber);
  const to = accounts.find(a => a.accountNumber === second.accountNumber);
  assert(balance(from) === 1000, 'Transfer sender balance did not equal 1000');
  assert(balance(to) === 200, 'Transfer receiver balance did not equal 200');
  console.log('PASS transfer between own accounts');

  const history = await request(`/accounts/${encodeURIComponent(first.accountNumber)}/transactions`);
  assert(Array.isArray(history) && history.length >= 3, 'Expected transaction history to include deposit, withdrawal, and transfer');
  console.log('PASS transaction history');
  console.log('ALL SMOKE TESTS PASSED');
  console.log(`Created isolated smoke-test customer: ${email}`);
}

main().catch(error => {
  console.error('SMOKE TEST FAILED:', error.message);
  process.exitCode = 1;
});
