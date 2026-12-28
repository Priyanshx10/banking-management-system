import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { Activity, ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Bell, Check, ChevronDown, CircleHelp, CreditCard, Eye, EyeOff, Landmark, LayoutDashboard, LogOut, Menu, Plus, RefreshCw, ShieldCheck, Sparkles, Wallet, X } from 'lucide-react';
import { Account, Transaction, bankingApi, clearAuth, getAuth } from './api';

type View = 'overview' | 'accounts' | 'activity';
type Notice = { kind: 'success' | 'error'; text: string } | null;
const money = (value: number | string) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(Number(value || 0));
const shortDate = (value: string) => new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(value));

export default function App() {
  const [authenticated, setAuthenticated] = useState(Boolean(getAuth()));
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [view, setView] = useState<View>('overview');
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedAccount, setSelectedAccount] = useState('');
  const [notice, setNotice] = useState<Notice>(null);
  const [loading, setLoading] = useState(false);
  const [showBalance, setShowBalance] = useState(true);
  const [mobileNav, setMobileNav] = useState(false);
  const [modal, setModal] = useState<'deposit' | 'withdraw' | 'transfer' | 'new-account' | null>(null);
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [form, setForm] = useState({ account: '', toAccount: '', amount: '', type: 'SAVINGS' as 'SAVINGS' | 'CURRENT' });

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await bankingApi.accounts();
      setAccounts(rows || []);
      const current = selectedAccount && rows.some(a => a.accountNumber === selectedAccount) ? selectedAccount : rows[0]?.accountNumber || '';
      setSelectedAccount(current);
      if (current) setTransactions(await bankingApi.transactions(current)); else setTransactions([]);
    } catch (error) { setNotice({ kind: 'error', text: error instanceof Error ? error.message : 'Unable to load your accounts.' }); }
    finally { setLoading(false); }
  }, [selectedAccount]);

  useEffect(() => { if (authenticated) void loadDashboard(); }, [authenticated, loadDashboard]);
  useEffect(() => { const handler = () => { setAuthenticated(false); setNotice({ kind: 'error', text: 'Your session expired. Please sign in again.' }); }; window.addEventListener('northstar:unauthorized', handler); return () => window.removeEventListener('northstar:unauthorized', handler); }, []);
  useEffect(() => { if (!notice) return; const timer = window.setTimeout(() => setNotice(null), 5000); return () => window.clearTimeout(timer); }, [notice]);

  const totalBalance = useMemo(() => accounts.reduce((sum, account) => sum + Number(account.balance || 0), 0), [accounts]);
  const selected = accounts.find(a => a.accountNumber === selectedAccount) || accounts[0];

  async function submitAuth(event: FormEvent) {
    event.preventDefault(); setLoading(true);
    try {
      if (authMode === 'register') await bankingApi.register(authForm);
      await bankingApi.authenticate(authForm.email, authForm.password);
      setAuthenticated(true); setNotice({ kind: 'success', text: authMode === 'register' ? 'Your account has been created. Welcome to Northstar.' : 'Welcome back. You are securely signed in.' });
    } catch (error) { setNotice({ kind: 'error', text: error instanceof Error ? error.message : 'Authentication failed.' }); }
    finally { setLoading(false); }
  }

  async function submitAction(event: FormEvent) {
    event.preventDefault();
    const amount = Number(form.amount);
    if (modal !== 'new-account' && (!Number.isFinite(amount) || amount <= 0)) { setNotice({ kind: 'error', text: 'Enter an amount greater than zero.' }); return; }
    setLoading(true);
    try {
      if (modal === 'new-account') await bankingApi.createAccount(form.type, amount || 0);
      if (modal === 'deposit') await bankingApi.deposit(form.account, amount);
      if (modal === 'withdraw') await bankingApi.withdraw(form.account, amount);
      if (modal === 'transfer') {
        if (!form.toAccount || form.toAccount === form.account) throw new Error('Choose a different destination account.');
        await bankingApi.transfer(form.account, form.toAccount, amount);
      }
      setModal(null); setForm({ account: selectedAccount, toAccount: '', amount: '', type: 'SAVINGS' });
      setNotice({ kind: 'success', text: 'Your request was completed successfully.' });
      await loadDashboard();
    } catch (error) { setNotice({ kind: 'error', text: error instanceof Error ? error.message : 'Transaction could not be completed.' }); }
    finally { setLoading(false); }
  }

  function openModal(kind: typeof modal) { setForm({ account: selectedAccount || accounts[0]?.accountNumber || '', toAccount: '', amount: '', type: 'SAVINGS' }); setModal(kind); }
  function signOut() { clearAuth(); setAuthenticated(false); setAccounts([]); setTransactions([]); setNotice({ kind: 'success', text: 'You have been signed out.' }); }

  if (!authenticated) return <AuthScreen mode={authMode} setMode={setAuthMode} values={authForm} setValues={setAuthForm} onSubmit={submitAuth} loading={loading} notice={notice} />;

  return <div className="app-shell">
    <aside className={'sidebar ' + (mobileNav ? 'sidebar-open' : '')}>
      <div className="brand"><div className="brand-mark"><Landmark size={21} /></div><span>northstar<span className="brand-dot">.</span></span><button className="icon-btn close-nav" onClick={() => setMobileNav(false)} aria-label="Close menu"><X size={19} /></button></div>
      <div className="workspace-label">YOUR MONEY, IN MOTION</div>
      <nav className="side-nav" aria-label="Main navigation">
        <button className={view === 'overview' ? 'nav-link active' : 'nav-link'} onClick={() => { setView('overview'); setMobileNav(false); }}><LayoutDashboard size={18} />Overview</button>
        <button className={view === 'accounts' ? 'nav-link active' : 'nav-link'} onClick={() => { setView('accounts'); setMobileNav(false); }}><Wallet size={18} />My accounts</button>
        <button className={view === 'activity' ? 'nav-link active' : 'nav-link'} onClick={() => { setView('activity'); setMobileNav(false); }}><Activity size={18} />Transactions</button>
      </nav>
      <div className="sidebar-bottom"><div className="security-card"><div className="security-icon"><ShieldCheck size={18} /></div><strong>Your security matters</strong><p>Keep your sign-in details private. Northstar support will never ask for your password.</p></div><button className="nav-link signout" onClick={signOut}><LogOut size={18} />Sign out</button><div className="sidebar-foot">NORTHSTAR BANKING · CUSTOMER PORTAL</div></div>
    </aside>
    {mobileNav && <button className="mobile-scrim" onClick={() => setMobileNav(false)} aria-label="Close navigation" />}
    <main className="main-area">
      <header className="topbar"><button className="icon-btn menu-btn" onClick={() => setMobileNav(true)} aria-label="Open menu"><Menu size={21} /></button><div className="breadcrumb">Personal banking <span>/</span> <b>{view === 'overview' ? 'Overview' : view === 'accounts' ? 'My accounts' : 'Transactions'}</b></div><div className="top-actions"><span className="secure-label"><span />Secure session</span><button className="icon-btn" aria-label="Help"><CircleHelp size={19} /></button><div className="avatar">NS</div></div></header>
      <div className="page-content">
        {notice && <div className={'toast ' + notice.kind} role="status"><span>{notice.kind === 'success' ? <Check size={17} /> : <X size={17} />}</span>{notice.text}<button onClick={() => setNotice(null)} aria-label="Dismiss notification"><X size={16} /></button></div>}
        {view === 'overview' && <>
          <div className="welcome-row"><div><div className="eyebrow"><Sparkles size={14} /> YOUR FINANCIAL HOME</div><h1>Good to see you<span className="heading-period">.</span></h1><p className="subheading">Here’s what’s happening with your money today.</p></div><button className="button button-light refresh-btn" onClick={() => void loadDashboard()} disabled={loading}><RefreshCw size={16} className={loading ? 'spin' : ''} />Refresh</button></div>
          <section className="balance-card"><div className="balance-orb orb-one"/><div className="balance-orb orb-two"/><div className="balance-top"><span className="balance-label">TOTAL ACCOUNT BALANCE</span><button className="balance-toggle" onClick={() => setShowBalance(!showBalance)}>{showBalance ? <Eye size={16} /> : <EyeOff size={16} />}{showBalance ? 'Hide balance' : 'Show balance'}</button></div><div className="balance-amount">{showBalance ? money(totalBalance) : '••••••••'}</div><div className="balance-foot"><span><span className="live-dot"/>Across {accounts.length} {accounts.length === 1 ? 'account' : 'accounts'}</span><span className="balance-foot-note">INR · Indian Rupee</span></div></section>
          <div className="section-heading"><div><h2>Quick actions</h2><p>Move money with confidence.</p></div></div>
          <div className="quick-grid"><ActionTile icon={<ArrowDownLeft size={19}/>} title="Deposit" desc="Add money to an account" onClick={() => openModal('deposit')} /><ActionTile icon={<ArrowUpRight size={19}/>} title="Withdraw" desc="Move money out" onClick={() => openModal('withdraw')} /><ActionTile icon={<ArrowLeftRight size={19}/>} title="Transfer" desc="Between your accounts" onClick={() => openModal('transfer')} /><ActionTile icon={<Plus size={19}/>} title="New account" desc="Open a savings or current" onClick={() => openModal('new-account')} /></div>
          <div className="dashboard-columns"><section className="panel accounts-panel"><div className="panel-heading"><div><h2>Your accounts</h2><p>All your money, one place.</p></div><button className="text-button" onClick={() => setView('accounts')}>View all <span>→</span></button></div>{accounts.length === 0 ? <EmptyState title="Your banking starts here" text="Open your first account to start managing your money." action="Open an account" onClick={() => openModal('new-account')} /> : <div className="account-list">{accounts.slice(0, 3).map(account => <AccountRow key={account.accountNumber} account={account} onClick={() => { setSelectedAccount(account.accountNumber); setView('accounts'); }} />)}</div>}</section>
          <section className="panel activity-panel"><div className="panel-heading"><div><h2>Recent activity</h2><p>Your latest transactions.</p></div><button className="text-button" onClick={() => setView('activity')}>See all <span>→</span></button></div>{transactions.length === 0 ? <EmptyState title="No activity yet" text="Your deposits, withdrawals and transfers will show up here." /> : <div className="transaction-list">{transactions.slice(0, 4).map(tx => <TransactionRow key={tx.id} transaction={tx} />)}</div>}</section></div>
          <div className="disclaimer"><ShieldCheck size={16}/><span>Your accounts and transactions are protected by customer-level access controls.</span><span className="disclaimer-right">Need help? Contact your bank administrator.</span></div>
        </>}
        {view === 'accounts' && <><PageTitle eyebrow="YOUR MONEY" title="My accounts" subtitle="Manage your accounts and keep track of every balance." action={<button className="button button-primary" onClick={() => openModal('new-account')}><Plus size={17}/>Open account</button>} />{accounts.length ? <div className="account-cards">{accounts.map((account, i) => <div className={'account-card account-card-' + (i % 3)} key={account.accountNumber}><div className="account-card-top"><span className="account-chip"><CreditCard size={17}/></span><span className="status-pill"><span/>Active</span></div><div className="account-kind">{account.type === 'SAVINGS' ? 'SAVINGS ACCOUNT' : 'CURRENT ACCOUNT'}</div><div className="account-card-balance">{money(account.balance)}</div><div className="account-card-number">•••• •••• {account.accountNumber.slice(-4)}</div><div className="account-card-bottom"><span>{account.accountNumber}</span><button onClick={() => { setSelectedAccount(account.accountNumber); setView('activity'); }}>View activity →</button></div></div>)}</div> : <div className="panel"><EmptyState title="No accounts yet" text="Create a savings or current account to get started." action="Open your first account" onClick={() => openModal('new-account')} /></div>}</>}
        {view === 'activity' && <><PageTitle eyebrow="TRANSPARENCY, ALWAYS" title="Transactions" subtitle="A clear record of money moving in and out." action={<button className="button button-light" onClick={() => void loadDashboard()}><RefreshCw size={16}/>Refresh</button>} />{accounts.length > 0 && <div className="filter-row"><label htmlFor="account-filter">Account</label><select id="account-filter" value={selectedAccount} onChange={async e => { setSelectedAccount(e.target.value); try { setTransactions(await bankingApi.transactions(e.target.value)); } catch (error) { setNotice({kind:'error',text:error instanceof Error ? error.message : 'Unable to load transactions.'}); } }}><option value="">Choose account</option>{accounts.map(a => <option key={a.accountNumber} value={a.accountNumber}>{a.type} · {a.accountNumber}</option>)}</select></div>}<div className="panel full-activity"><div className="panel-heading"><div><h2>All activity</h2><p>{transactions.length} {transactions.length === 1 ? 'transaction' : 'transactions'} recorded</p></div></div>{transactions.length ? <div className="transaction-list transaction-list-large">{transactions.map(tx => <TransactionRow key={tx.id} transaction={tx} />)}</div> : <EmptyState title="Nothing to show" text="Choose an account or make your first transaction." />}</div></>}
      </div>
    </main>
    {modal && <div className="modal-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setModal(null); }}><div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div className="modal-head"><div><div className="eyebrow">NORTHSTAR BANKING</div><h2 id="modal-title">{modal === 'new-account' ? 'Open a new account' : modal === 'deposit' ? 'Deposit money' : modal === 'withdraw' ? 'Withdraw money' : 'Transfer funds'}</h2></div><button className="icon-btn" onClick={() => setModal(null)} aria-label="Close dialog"><X size={20}/></button></div><p className="modal-copy">{modal === 'new-account' ? 'Choose the account that works for you.' : 'Review the details carefully before you continue.'}</p><form onSubmit={submitAction} className="modal-form">{modal === 'new-account' ? <><label>Account type<select value={form.type} onChange={e => setForm({...form,type:e.target.value as 'SAVINGS'|'CURRENT'})}><option value="SAVINGS">Savings account</option><option value="CURRENT">Current account</option></select></label><label>Opening balance <span className="optional">(INR)</span><input type="number" min="0" step="0.01" value={form.amount} onChange={e => setForm({...form,amount:e.target.value})} placeholder="0.00" /></label></> : <><label>From account<select value={form.account} onChange={e => setForm({...form,account:e.target.value})}>{accounts.map(a => <option key={a.accountNumber} value={a.accountNumber}>{a.type} · {a.accountNumber} · {money(a.balance)}</option>)}</select></label>{modal === 'transfer' && <label>To account<select value={form.toAccount} onChange={e => setForm({...form,toAccount:e.target.value})}><option value="">Select destination account</option>{accounts.filter(a => a.accountNumber !== form.account).map(a => <option key={a.accountNumber} value={a.accountNumber}>{a.type} · {a.accountNumber}</option>)}</select></label>}<label>Amount <span className="optional">(INR)</span><div className="amount-input"><span>₹</span><input type="number" min="0.01" step="0.01" required value={form.amount} onChange={e => setForm({...form,amount:e.target.value})} placeholder="0.00" /></div></label></>}<div className="modal-note"><ShieldCheck size={16}/><span>Transactions are submitted securely. Do not refresh while a request is processing.</span></div><div className="modal-actions"><button type="button" className="button button-light" onClick={() => setModal(null)}>Cancel</button><button className="button button-primary" type="submit" disabled={loading}>{loading ? 'Processing…' : 'Confirm ' + (modal === 'new-account' ? 'account' : 'transaction')}</button></div></form></div></div>}
  </div>;
}

function AuthScreen({ mode, setMode, values, setValues, onSubmit, loading, notice }: { mode: 'login'|'register'; setMode: (v:'login'|'register')=>void; values:{name:string;email:string;password:string}; setValues:(v:{name:string;email:string;password:string})=>void; onSubmit:(e:FormEvent)=>void; loading:boolean; notice:Notice }) {
  return <div className="auth-shell"><div className="auth-visual"><div className="auth-brand"><div className="brand-mark"><Landmark size={21}/></div>northstar<span className="brand-dot">.</span></div><div className="auth-visual-copy"><div className="eyebrow"><Sparkles size={14}/> BANKING, REIMAGINED</div><h1>Your money.<br/>Your momentum.</h1><p>A clearer view of your finances, with the tools to move forward confidently.</p><div className="auth-art"><div className="art-ring ring-a"/><div className="art-ring ring-b"/><div className="art-card"><div className="art-card-top"><span>northstar.</span><CreditCard size={22}/></div><div className="art-card-label">AVAILABLE BALANCE</div><div className="art-card-value">₹ ••••••</div><div className="art-card-bottom"><span>YOUR FINANCIAL FUTURE</span><span>✦</span></div></div><div className="art-spark spark-a">✦</div><div className="art-spark spark-b">✧</div></div></div><div className="auth-visual-foot"><ShieldCheck size={15}/> Secure customer banking portal</div></div><div className="auth-panel"><div className="auth-panel-inner"><div className="auth-mobile-brand"><div className="brand-mark"><Landmark size={19}/></div>northstar<span className="brand-dot">.</span></div><div className="eyebrow">WELCOME {mode === 'login' ? 'BACK' : 'ABOARD'}</div><h2>{mode === 'login' ? 'Sign in to your account' : 'Create your account'}</h2><p className="auth-sub">{mode === 'login' ? 'Enter your details to access your banking dashboard.' : 'A few details and you’re ready to get started.'}</p>{notice && <div className={'toast auth-toast ' + notice.kind}>{notice.text}</div>}<form className="auth-form" onSubmit={onSubmit}>{mode === 'register' && <label>Full name<input autoComplete="name" required maxLength={120} value={values.name} onChange={e=>setValues({...values,name:e.target.value})} placeholder="Your full name"/></label>}<label>Email address<input type="email" autoComplete="email" required maxLength={180} value={values.email} onChange={e=>setValues({...values,email:e.target.value})} placeholder="you@example.com"/></label><label>Password<input type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={mode === 'register' ? 12 : 1} maxLength={72} required value={values.password} onChange={e=>setValues({...values,password:e.target.value})} placeholder={mode === 'register' ? 'At least 12 characters' : 'Enter your password'}/>{mode === 'register' && <span className="field-hint">Use at least 12 characters.</span>}</label><button className="button button-primary auth-submit" type="submit" disabled={loading}>{loading ? 'Please wait…' : mode === 'login' ? 'Sign in securely' : 'Create account'}<span>→</span></button></form><div className="auth-switch">{mode === 'login' ? 'New to Northstar?' : 'Already have an account?'} <button onClick={()=>setMode(mode === 'login' ? 'register' : 'login')}>{mode === 'login' ? 'Create an account' : 'Sign in'}</button></div><div className="auth-security"><ShieldCheck size={16}/><span>Your connection is protected. Sign-in credentials are held only for this browser session.</span></div><div className="auth-footer">NORTHSTAR BANKING · DEMO CUSTOMER PORTAL</div></div></div></div>;
}
function ActionTile({icon,title,desc,onClick}:{icon:ReactNode;title:string;desc:string;onClick:()=>void}) { return <button className="action-tile" onClick={onClick}><span className="action-icon">{icon}</span><span className="action-title">{title}</span><span className="action-desc">{desc}</span><span className="action-arrow">↗</span></button>; }
function AccountRow({account,onClick}:{account:Account;onClick:()=>void}) { return <button className="account-row" onClick={onClick}><span className="account-row-icon"><CreditCard size={18}/></span><span className="account-row-main"><strong>{account.type === 'SAVINGS' ? 'Savings account' : 'Current account'}</strong><small>•••• {account.accountNumber.slice(-4)} · {account.accountNumber}</small></span><strong className="account-row-balance">{money(account.balance)}</strong><span className="row-chevron">→</span></button>; }
function TransactionRow({transaction}:{transaction:Transaction}) { const incoming = /DEPOSIT|CREDIT/i.test(transaction.type); return <div className="transaction-row"><span className={'transaction-icon ' + (incoming ? 'incoming' : 'outgoing')}>{incoming ? <ArrowDownLeft size={17}/> : <ArrowUpRight size={17}/>}</span><span className="transaction-main"><strong>{transaction.description || transaction.type.replaceAll('_',' ')}</strong><small>{shortDate(transaction.createdAt)} · {transaction.accountNumber}</small></span><span className={'transaction-amount ' + (incoming ? 'positive' : '')}>{incoming ? '+' : '−'}{money(transaction.amount)}</span></div>; }
function EmptyState({title,text,action,onClick}:{title:string;text:string;action?:string;onClick?:()=>void}) { return <div className="empty-state"><span className="empty-icon"><Wallet size={20}/></span><strong>{title}</strong><p>{text}</p>{action && onClick && <button className="text-button" onClick={onClick}>{action} →</button>}</div>; }
function PageTitle({eyebrow,title,subtitle,action}:{eyebrow:string;title:string;subtitle:string;action?:ReactNode}) { return <div className="welcome-row page-title-row"><div><div className="eyebrow">{eyebrow}</div><h1>{title}<span className="heading-period">.</span></h1><p className="subheading">{subtitle}</p></div>{action}</div>; }
