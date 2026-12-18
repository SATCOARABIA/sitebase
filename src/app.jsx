import React from 'react';
import { createRoot } from 'react-dom/client';
import { Icon } from './ui.jsx';
import { load, save, renewals, invBalance, daysTo } from './store.js';
import { People, Renewals, EmployeeDrawer } from './pages-people.jsx';
import { Hiring, Sites, Invoices } from './pages-ops.jsx';
import { Home, Finance, Settings, Help, CAN } from './pages-main.jsx';
import './styles.css';

const PRODUCT = 'SiteBase';

function Login({ db, onIn }) {
  const [email, setEmail] = React.useState('');
  const [pw, setPw] = React.useState('');
  const [err, setErr] = React.useState('');
  const c = db.company;
  const submit = (e) => {
    e.preventDefault();
    const em = email.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return setErr('Enter a valid email address.');
    if (!pw) return setErr('Enter your password.');
    const u = db.users.find((x) => x.email.toLowerCase() === em);
    if (u && !u.active) return setErr('Your access is switched off. Ask your company admin.');
    if (u) return onIn(u);
    // Demo only: a new email signs in as a company admin, so visitors can try with their own email.
    const local = em.split('@')[0].replace(/[._-]+/g, ' ').trim();
    const name = local ? local.replace(/\b\w/g, (c) => c.toUpperCase()) : 'Admin';
    onIn({ id: 'u' + Date.now().toString(36), name: name === 'Admin' ? 'Company Admin' : name, email: em, role: 'Admin', active: true }, true);
  };
  return <div className="login"><form className="login-c" onSubmit={submit}>
    <div className="brand"><div className="brand-logo" style={{ width: 48, height: 48 }}>{c.logo ? <img src={c.logo} alt="" /> : c.short}</div><div className="brand-txt"><b>{c.name}</b><span>Workforce &amp; operations</span></div></div>
    <h1>Sign in</h1>
    <div className="f"><label htmlFor="em">Work email</label><input id="em" type="email" autoComplete="username" value={email} onChange={(e) => { setEmail(e.target.value); setErr(''); }} placeholder="you@company.com" autoFocus /></div>
    <div className="f"><label htmlFor="pw">Password</label><input id="pw" type="password" autoComplete="current-password" value={pw} onChange={(e) => { setPw(e.target.value); setErr(''); }} /></div>
    {err && <div role="alert" style={{ color: 'var(--red)', fontSize: 14 }}>{err}</div>}
    <button className="btn primary" type="submit" style={{ width: '100%' }}>Sign in</button>
    <button className="btn" type="button" style={{ width: '100%' }} onClick={() => setErr('Password reset email sent (demo).')}>Forgot password?</button>
    <div className="or">or</div>
    <button className="btn" type="button" style={{ width: '100%' }} onClick={() => onIn(db.users.find((u) => u.role === 'Admin'))}><Icon name="ms" size={18} />Sign in with Microsoft</button>
    <div style={{ background: 'var(--blue-bg)', borderRadius: 12, padding: '10px 12px', fontSize: 13.5, color: 'var(--accent-2)' }}><b>Demo:</b> sign in with any email and any password.</div>
    <div className="powered">Powered by {PRODUCT}</div>
  </form></div>;
}

function App() {
  const [db, setDb] = React.useState(load);
  const [page, setPage] = React.useState(() => (location.hash.slice(1) || 'home'));
  const [emp, setEmp] = React.useState(null); // {e, tab}
  const [toastMsg, setToast] = React.useState('');
  const [navOpen, setNavOpen] = React.useState(false);
  const [q, setQ] = React.useState('');
  React.useEffect(() => { save(db); }, [db]);
  React.useEffect(() => {
    document.documentElement.style.setProperty('--accent', db.company.accent);
    document.documentElement.style.setProperty('--accent-2', db.company.accent);
    document.documentElement.style.setProperty('--accent-soft', db.company.accent + '17');
    document.title = (db.company.name || PRODUCT) + ' · ' + PRODUCT;
  }, [db.company]);
  React.useEffect(() => { const h = () => setPage(location.hash.slice(1) || 'home'); window.addEventListener('hashchange', h); return () => window.removeEventListener('hashchange', h); }, []);
  const update = (fn) => setDb((old) => { const d = JSON.parse(JSON.stringify(old)); fn(d); return d; });
  const toast = (m) => { setToast(m); clearTimeout(window.__t); window.__t = setTimeout(() => setToast(''), 2800); };
  const go = (p, opts) => { location.hash = p; setPage(p); setNavOpen(false); window.scrollTo(0, 0); if (opts?.add && p === 'people') setEmp({ e: null }); if (opts?.add && p === 'invoices') setTimeout(() => document.querySelector('.ph .btn.primary')?.click(), 50); };
  const open = (kind, e, tab) => setEmp({ e, tab });

  if (!db.me) return <Login db={db} onIn={(u, isNew) => update((d) => { if (isNew) d.users = [...d.users, u]; d.me = u; })} />;
  const allowed = CAN[db.me.role] || CAN.Admin;
  const cur = allowed.includes(page) ? page : 'home';

  const ren = renewals(db);
  const camp = db.employees.filter((e) => e.status === 'In camp').length;
  const overdue = db.invoices.filter((i) => invBalance(i) > 0 && daysTo(i.due) < 0).length;
  const nav = [
    ['home', 'Home', 'home'],
    ['grp', 'People'], ['people', 'Staff', 'people', db.employees.length], ['renewals', 'Papers to renew', 'doc', ren.filter((r) => r.kind === 'doc').length, true], ['training', 'Training', 'training', ren.filter((r) => r.kind === 'training').length], ['hiring', 'Hiring', 'hiring', db.candidates.length],
    ['grp', 'Work'], ['sites', 'Sites', 'site', camp, camp > 0], ['invoices', 'Invoices', 'invoice', overdue, overdue > 0], ['finance', 'Salaries & costs', 'finance'],
    ['sep'], ['settings', 'Settings', 'settings'], ['help', 'Help & requests', 'help'],
  ].filter((n) => n[0] === 'grp' || n[0] === 'sep' || allowed.includes(n[0]));

  const searchHits = q.trim().length > 1 ? [
    ...db.employees.filter((e) => (e.name + e.empNo + e.designation).toLowerCase().includes(q.toLowerCase())).slice(0, 5).map((e) => ({ t: e.name, s: 'Staff · ' + e.designation, a: () => open('emp', e) })),
    ...db.invoices.filter((i) => (i.no + i.customer).toLowerCase().includes(q.toLowerCase())).slice(0, 4).map((i) => ({ t: i.no, s: 'Invoice · ' + i.customer, a: () => go('invoices') })),
    ...db.sites.filter((s) => (s.name + s.customer).toLowerCase().includes(q.toLowerCase())).slice(0, 3).map((s) => ({ t: s.name, s: 'Site · ' + s.customer, a: () => go('sites') })),
  ] : [];
  const props = { db, update, toast, go, open, setDb };
  const c = db.company;
  return <>
    <div className="demo-bar">Demo version with sample data. Changes stay in this browser. <button onClick={() => go('settings')}>Settings → Demo data</button></div>
    <header className="top"><div className="top-in">
      <button className="iconbtn menu-btn" aria-label="Menu" onClick={() => setNavOpen(true)}><Icon name="menu" /></button>
      <button className="brand" onClick={() => go('home')} style={{ border: 0, background: 'transparent', cursor: 'pointer', padding: 0, textAlign: 'left' }}>
        <span className="brand-logo">{c.logo ? <img src={c.logo} alt="" /> : c.short}</span>
        <span className="brand-txt"><b>{c.name}</b><span>Workforce &amp; operations</span></span></button>
      <div className="search-wrap" style={{ position: 'relative', flex: '1 1 300px', maxWidth: 520 }}>
        <label className="search" style={{ maxWidth: 'none' }}><Icon name="search" size={18} /><input aria-label="Search" placeholder="Search a person, invoice or site…" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && searchHits[0]) { searchHits[0].a(); setQ(''); } if (e.key === 'Escape') setQ(''); }} /></label>
        {searchHits.length > 0 && <div className="card" style={{ position: 'absolute', top: 50, left: 0, right: 0, padding: 6, zIndex: 40, boxShadow: '0 16px 40px rgba(15,23,42,.12)' }}>
          {searchHits.map((h, i) => <button key={i} className="nav" style={{ height: 'auto', padding: '10px 12px', flexDirection: 'column', alignItems: 'flex-start', gap: 0 }} onClick={() => { h.a(); setQ(''); }}><b style={{ fontWeight: 600 }}>{h.t}</b><span style={{ fontSize: 13, color: 'var(--muted)' }}>{h.s}</span></button>)}</div>}
      </div>
      <div className="top-right">
        <button className="iconbtn" aria-label={'Alerts, ' + (ren.filter((r) => r.n <= 7).length + overdue) + ' urgent'} onClick={() => go('home')}><Icon name="bell" />{ren.filter((r) => r.n <= 7).length + overdue > 0 && <span className="badge">{ren.filter((r) => r.n <= 7).length + overdue}</span>}</button>
        <button className="avatar" aria-label="Sign out" title={db.me.name + ' · click to sign out'} onClick={() => { if (confirm('Sign out?')) update((d) => { d.me = null; }); }}>{db.me.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</button>
      </div>
    </div></header>
    <div className="shell">
      {navOpen && <div className="overlay" style={{ zIndex: 55 }} onClick={() => setNavOpen(false)} />}
      <nav className={'side' + (navOpen ? ' open' : '')} aria-label="Main menu">
        {nav.map((n, i) => n[0] === 'grp' ? <div key={i} className="grp">{n[1]}</div> : n[0] === 'sep' ? <div key={i} className="sep" /> :
          <button key={n[0]} className={'nav' + (cur === n[0] ? ' on' : '')} onClick={() => go(n[0])} aria-current={cur === n[0] ? 'page' : undefined}><Icon name={n[2]} />{n[1]}{n[3] ? <span className={'cnt' + (n[4] ? ' hot' : '')}>{n[3]}</span> : null}</button>)}
        <div style={{ marginTop: 'auto', padding: '14px 12px 4px', fontSize: 12.5, color: 'var(--faint)' }}>Signed in as {db.me.name}<br />Powered by {PRODUCT}</div>
      </nav>
      <main className="main">
        {cur === 'home' && <Home {...props} />}
        {cur === 'people' && <People {...props} />}
        {cur === 'renewals' && <Renewals {...props} only="doc" />}
        {cur === 'training' && <Renewals {...props} only="training" />}
        {cur === 'hiring' && <Hiring {...props} />}
        {cur === 'sites' && <Sites {...props} />}
        {cur === 'invoices' && <Invoices {...props} />}
        {cur === 'finance' && <Finance {...props} />}
        {cur === 'settings' && <Settings {...props} />}
        {cur === 'help' && <Help {...props} />}
      </main>
    </div>
    {emp && <EmployeeDrawer {...props} emp={emp.e} startTab={emp.tab} onClose={() => setEmp(null)} />}
    {toastMsg && <div className="toast" role="status">{toastMsg}</div>}
  </>;
}

createRoot(document.getElementById('root')).render(<App />);
