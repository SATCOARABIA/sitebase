import React from 'react';
import { Icon, Tag, Who, Modal, Field, Empty } from './ui.jsx';
import { fmtDate, fmtShort, daysTo, money, renewals, invBalance, uid, isoToday, reset, STAGES } from './store.js';

const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };

// ---------------- Home ----------------
export function Home({ db, update, go, toast }) {
  const ren = renewals(db);
  const camp = db.employees.filter((e) => e.status === 'In camp');
  const campMax = camp.reduce((m, e) => Math.max(m, -daysTo(e.joinDate)), 0);
  const overdue = db.invoices.filter((i) => invBalance(i) > 0 && daysTo(i.due) < 0);
  const owed = db.invoices.reduce((s, i) => s + invBalance(i), 0);
  const bills = db.bills.filter((b) => !b.approved);
  const expired = ren.filter((r) => r.n < 0).length;
  const week = ren.filter((r) => r.n >= 0 && r.n <= 7).length;
  const items = [];
  if (overdue.length) items.push({ tone: 'red', tag: 'Overdue', hot: true, title: `${overdue.length === 1 ? 'A customer has' : 'Customers have'} not paid ${overdue.length} invoice${overdue.length > 1 ? 's' : ''}`, sub: money(overdue.reduce((s, i) => s + invBalance(i), 0)) + ' · up to ' + Math.max(...overdue.map((i) => -daysTo(i.due))) + ' days late', btn: 'Send reminder', act: () => go('invoices') });
  if (camp.length) items.push({ tone: campMax > db.alerts.campDays ? 'red' : 'amber', tag: campMax > db.alerts.campDays ? 'Overdue' : 'Today', title: `${camp.length} worker${camp.length > 1 ? 's' : ''} waiting in camp for a site`, sub: 'Longest wait ' + campMax + ' days', btn: 'Send to site', act: () => go('sites') });
  if (expired) items.push({ tone: 'red', tag: 'Expired', title: `${expired} document${expired > 1 ? 's have' : ' has'} expired`, sub: 'Renew now to avoid fines and site refusals', btn: 'See them', act: () => go('renewals') });
  if (week) items.push({ tone: 'amber', tag: 'This week', title: `${week} document${week > 1 ? 's' : ''} or training${week > 1 ? 's' : ''} expire this week`, sub: ren.filter((r) => r.n >= 0 && r.n <= 7).map((r) => r.what).slice(0, 2).join(', '), btn: 'Renew', act: () => go('renewals') });
  const later = ren.filter((r) => r.n > 7).length;
  if (later) items.push({ tone: 'blue', tag: 'Next ' + db.alerts.upcoming + ' days', title: `${later} more to renew soon`, sub: 'Plan ahead: passports, IDs, gate passes', btn: 'Plan', act: () => go('renewals') });
  if (bills.length) items.push({ tone: 'blue', tag: 'To do', title: 'Supplier bills to approve', sub: bills.length + ' bills · ' + money(bills.reduce((s, b) => s + b.amount, 0)), btn: 'Review', act: () => go('finance') });

  const upcoming = [
    ...ren.filter((r) => r.n >= 0).map((r) => ({ d: r.expiry, t: r.what + ' expires', s: r.emp.name })),
    ...db.invoices.filter((i) => invBalance(i) > 0 && daysTo(i.due) >= 0).map((i) => ({ d: i.due, t: 'Payment due from customer', s: i.customer + ' · ' + money(invBalance(i)) })),
    ...db.tasks.filter((t) => !t.done && daysTo(t.due) >= 0).map((t) => ({ d: t.due, t: t.title, s: t.who })),
  ].sort((a, b) => (a.d < b.d ? -1 : 1)).slice(0, 4);

  const onSite = db.employees.filter((e) => e.status === 'On site').length;
  const apps = [
    { k: 'people', t: 'People & HR', s: `${db.employees.length} staff · ${ren.length} papers to renew`, bg: '#EEF2FB', c: '#2558D6', i: 'people' },
    { k: 'sites', t: 'Sites & deployment', s: `${onSite} on site · ${camp.length} waiting in camp`, bg: '#F2EEFC', c: '#6D3FC0', i: 'site' },
    { k: 'invoices', t: 'Invoices', s: `${money(owed)} waiting to be paid`, bg: '#FFF4E5', c: '#B45309', i: 'invoice' },
    { k: 'finance', t: 'Salaries & costs', s: 'Payroll, bills & profit', bg: '#E7F6EE', c: '#067647', i: 'finance' },
    { k: 'hiring', t: 'Hiring', s: `${db.candidates.length} candidates in progress`, bg: '#E6F4F6', c: '#0E7490', i: 'hiring' },
  ];
  const [newTask, setNewTask] = React.useState(null);
  return <div className="page">
    <div className="ph"><div>
      <p style={{ margin: '0 0 6px', fontSize: 14, color: 'var(--muted)' }}>{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
      <h1 style={{ fontSize: 32 }}>{greet()}{(() => { const f = (db.me?.name || '').split(' ')[0]; return f && !/^(admin|company|info|mail|hr|accounts?)$/i.test(f) ? ', ' + f : ''; })()}</h1>
      <p style={{ color: '#334155', fontSize: 17 }}>{items.length ? <>You have <b style={{ color: '#C8341E' }}>{items.length} thing{items.length > 1 ? 's' : ''}</b> that need you today. Everything else is on track.</> : 'All clear. Nothing needs you today.'}</p>
    </div><div className="acts"><button className="btn" onClick={() => go('people', { add: true })}><Icon name="plus" size={18} />Add employee</button><button className="btn primary" onClick={() => go('invoices', { add: true })}><Icon name="plus" size={18} />New invoice</button></div></div>

    <section className="apps" aria-label="Your apps">{apps.map((a) => <button key={a.k} className="app" onClick={() => go(a.k)}>
      <span className="ic" style={{ background: a.bg, color: a.c }}><Icon name={a.i} size={22} /></span><b>{a.t}</b><span>{a.s}</span></button>)}</section>

    <div className="two">
      <section className="card pad wide" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <h2 style={{ fontSize: 20, marginBottom: 10 }}>Needs your attention</h2>
        {items.length ? items.map((it, i) => <div key={i} className={'att' + (it.hot ? ' hot' : '')}>
          <Tag tone={it.tone}>{it.tag}</Tag><div className="txt"><b>{it.title}</b><span>{it.sub}</span></div>
          <button className={'btn' + (it.hot ? ' primary' : '')} onClick={it.act}>{it.btn}</button></div>)
          : <Empty>Nothing needs you right now.</Empty>}
      </section>
      <div className="narrow">
        <section className="card pad"><h2 style={{ fontSize: 20, marginBottom: 16 }}>Coming up</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>{upcoming.map((u, i) => <div key={i} style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            <div className="date"><small>{new Date(u.d + 'T12:00').toLocaleDateString('en-GB', { month: 'short' }).toUpperCase()}</small><b>{new Date(u.d + 'T12:00').getDate()}</b></div>
            <div style={{ minWidth: 0 }}><div style={{ fontSize: 15, fontWeight: 600 }}>{u.t}</div><div style={{ fontSize: 13, color: 'var(--muted)' }}>{u.s}</div></div></div>)}
            {!upcoming.length && <Empty>Nothing coming up.</Empty>}</div></section>
        <section className="card pad">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}><h2 style={{ fontSize: 20 }}>Team tasks</h2><button className="btn sm" onClick={() => setNewTask({ title: '', who: '', due: isoToday() })}><Icon name="plus" size={16} />Add</button></div>
          {db.tasks.map((t) => <label key={t.id} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: '10px 0', borderBottom: '1px solid var(--line-2)', cursor: 'pointer' }}>
            <input type="checkbox" checked={t.done} onChange={() => update((d) => { d.tasks = d.tasks.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)); })} style={{ width: 20, height: 20, marginTop: 2, accentColor: 'var(--accent)' }} />
            <span><span style={{ display: 'block', fontSize: 15, fontWeight: 600, textDecoration: t.done ? 'line-through' : 'none', color: t.done ? 'var(--muted)' : 'inherit' }}>{t.title}</span><span style={{ fontSize: 13, color: 'var(--muted)' }}>{t.who} · {t.done ? 'done' : 'due ' + fmtShort(t.due)}</span></span></label>)}
        </section>
      </div>
    </div>
    {newTask && <Modal title="New task" onClose={() => setNewTask(null)} footer={<><button className="btn" onClick={() => setNewTask(null)}>Cancel</button><button className="btn primary" onClick={() => { if (!newTask.title) return toast('Write the task'); update((d) => { d.tasks = [{ id: uid('t'), ...newTask, done: false }, ...d.tasks]; }); setNewTask(null); toast('Task added'); }}>Add task</button></>}>
      <Field label="What needs doing?"><input value={newTask.title} onChange={(e) => setNewTask({ ...newTask, title: e.target.value })} autoFocus /></Field>
      <Field label="Who"><input value={newTask.who} onChange={(e) => setNewTask({ ...newTask, who: e.target.value })} /></Field>
      <Field label="Due date"><input type="date" value={newTask.due} onChange={(e) => setNewTask({ ...newTask, due: e.target.value })} /></Field>
    </Modal>}
  </div>;
}

// ---------------- Salaries & costs ----------------
export function Finance({ db, update, toast }) {
  const payroll = db.employees.reduce((s, e) => s + (Number(e.salary) || 0), 0);
  const income = db.invoices.filter((i) => daysTo(i.date) >= -31).reduce((s, i) => s + i.amount, 0);
  const billsTot = db.bills.reduce((s, b) => s + b.amount, 0);
  const profit = income - payroll - billsTot;
  return <div className="page">
    <div className="ph"><div><h1>Salaries &amp; costs</h1><p>This month at a glance: money in, money out.</p></div></div>
    <div className="kpis">
      <div className="kpi"><div className="l">Invoiced this month</div><div className="v">{money(income)}</div></div>
      <div className="kpi"><div className="l">Salaries this month</div><div className="v">{money(payroll)}</div><div className="s">{db.employees.length} staff</div></div>
      <div className="kpi"><div className="l">Supplier bills</div><div className="v">{money(billsTot)}</div></div>
      <div className={'kpi ' + (profit >= 0 ? 'green' : 'red')}><div className="l">Left over (profit)</div><div className="v">{money(profit)}</div><div className="s">{profit >= 0 ? 'Income covers costs' : 'Costs are higher than income'}</div></div>
    </div>
    <div className="card"><div className="card-h"><div><h2>Supplier bills to approve</h2><p>Check each bill, then approve it for payment.</p></div></div>
      <div className="tbl-wrap"><table className="t"><thead><tr><th style={{ width: '36%' }}>Supplier</th><th style={{ width: '18%' }}>Bill no.</th><th style={{ width: '16%' }}>Date</th><th className="num" style={{ width: '14%' }}>Amount</th><th style={{ width: '16%' }}>Action</th></tr></thead>
        <tbody>{db.bills.map((b) => <tr key={b.id} style={{ cursor: 'default' }}><td>{b.supplier}</td><td>{b.no}</td><td>{fmtDate(b.date)}</td><td className="num">{money(b.amount)}</td>
          <td>{b.approved ? <Tag tone="green">Approved</Tag> : <button className="btn sm primary" onClick={() => { update((d) => { d.bills = d.bills.map((x) => (x.id === b.id ? { ...x, approved: true } : x)); }); toast('Bill approved'); }}>Approve</button>}</td></tr>)}</tbody></table></div></div>
    <div className="card"><div className="card-h"><div><h2>Salaries (WPS)</h2><p>What each person is paid this month.</p></div></div>
      <div className="tbl-wrap"><table className="t"><thead><tr><th style={{ width: '46%' }}>Person</th><th style={{ width: '28%' }}>Where</th><th className="num" style={{ width: '26%' }}>Monthly salary</th></tr></thead>
        <tbody>{db.employees.map((e) => <tr key={e.id} style={{ cursor: 'default' }}><td><Who name={e.name} sub={e.designation} /></td><td>{e.status}</td><td className="num">{money(e.salary)}</td></tr>)}</tbody>
        <tfoot><tr><td style={{ fontWeight: 700, padding: '13px 16px' }}>Total</td><td /><td className="num" style={{ fontWeight: 800, padding: '13px 16px' }}>{money(payroll)}</td></tr></tfoot></table></div></div>
  </div>;
}

// ---------------- Settings ----------------
export function Settings({ db, update, toast, setDb }) {
  const [tab, setTab] = React.useState('Company');
  const [c, setC] = React.useState(db.company);
  const [a, setA] = React.useState(db.alerts);
  const [u, setU] = React.useState(null);
  const logo = (file) => { if (!file) return; if (file.size > 600000) return toast('Please use a logo under 600 KB'); const r = new FileReader(); r.onload = () => setC((o) => ({ ...o, logo: r.result })); r.readAsDataURL(file); };
  const isAdmin = db.me?.role === 'Admin';
  return <div className="page">
    <div className="ph"><div><h1>Settings</h1><p>Make SiteBase yours: your company, your people, your rules.</p></div></div>
    <div className="tabs">{['Company', 'Users', 'Alerts', 'Demo data'].map((t) => <button key={t} className={'tab' + (tab === t ? ' on' : '')} onClick={() => setTab(t)}>{t}</button>)}</div>
    {!isAdmin && <div className="card pad" style={{ color: 'var(--muted)' }}>Only your company admin can change settings.</div>}
    {isAdmin && tab === 'Company' && <div className="card pad" style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 720 }}>
      <div style={{ display: 'flex', gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
        <div className="brand-logo" style={{ width: 72, height: 72, borderRadius: 16, fontSize: 22 }}>{c.logo ? <img src={c.logo} alt="Company logo" /> : (c.short || 'YC')}</div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}><label className="btn" style={{ cursor: 'pointer' }}>Upload logo<input type="file" accept="image/*" hidden onChange={(e) => logo(e.target.files[0])} /></label>{c.logo && <button className="btn ghost" onClick={() => setC({ ...c, logo: '' })}>Remove logo</button>}</div>
      </div>
      <div className="grid2">
        <Field label="Company name" full><input value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} /></Field>
        <Field label="Short name" hint="Shown when there is no logo (2–3 letters)"><input maxLength={3} value={c.short} onChange={(e) => setC({ ...c, short: e.target.value.toUpperCase() })} /></Field>
        <Field label="Main colour" hint="Buttons and highlights use this colour"><div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>{['#2558D6', '#0E7490', '#067647', '#B45309', '#6D3FC0', '#C8341E', '#0F172A'].map((col) => <button key={col} aria-label={'Colour ' + col} onClick={() => setC({ ...c, accent: col })} style={{ width: 32, height: 32, borderRadius: '50%', border: c.accent === col ? '3px solid #0F172A' : '2px solid #fff', boxShadow: '0 0 0 1px var(--line)', background: col, cursor: 'pointer' }} />)}</div></Field>
      </div>
      <div><button className="btn primary" onClick={() => { update((d) => { d.company = c; }); toast('Company details saved'); }}>Save company details</button></div>
    </div>}
    {isAdmin && tab === 'Users' && <div className="card">
      <div className="card-h"><div><h2>Users</h2><p>Each person signs in with their own email and password. Choose what they can see.</p></div><button className="btn primary" onClick={() => setU({ id: uid('u'), name: '', email: '', role: 'HR', active: true, isNew: true })}><Icon name="plus" size={18} />Add user</button></div>
      <div className="tbl-wrap"><table className="t"><thead><tr><th style={{ width: '40%' }}>Name</th><th style={{ width: '30%' }}>Can see</th><th style={{ width: '30%' }}>Status</th></tr></thead>
        <tbody>{db.users.map((x) => <tr key={x.id} onDoubleClick={() => setU(x)} title="Double-click to edit"><td><Who name={x.name} sub={x.email} /></td><td>{ROLES[x.role]}</td><td><Tag tone={x.active ? 'green' : ''}>{x.active ? 'Active' : 'Blocked'}</Tag></td></tr>)}</tbody></table></div>
    </div>}
    {isAdmin && tab === 'Alerts' && <div className="card pad" style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 720 }}>
      <div className="grid2">
        <Field label="Warn me (amber) when a paper expires within" hint="days"><input type="number" min="1" value={a.soon} onChange={(e) => setA({ ...a, soon: Number(e.target.value) })} /></Field>
        <Field label="Show on the renew list from" hint="days before expiry"><input type="number" min="1" value={a.upcoming} onChange={(e) => setA({ ...a, upcoming: Number(e.target.value) })} /></Field>
        <Field label="Alert when a worker waits in camp longer than" hint="days"><input type="number" min="1" value={a.campDays} onChange={(e) => setA({ ...a, campDays: Number(e.target.value) })} /></Field>
      </div>
      <div><button className="btn primary" onClick={() => { update((d) => { d.alerts = a; }); toast('Alert settings saved'); }}>Save alerts</button></div>
    </div>}
    {isAdmin && tab === 'Demo data' && <div className="card pad" style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 720 }}>
      <p style={{ margin: 0 }}>This demo keeps your changes in this browser only. Start over to bring back the original sample data.</p>
      <div><button className="btn danger" onClick={() => { if (confirm('Delete all changes and start the demo again?')) { setDb({ ...reset(), me: db.me }); toast('Demo reset'); } }}>Start the demo again</button></div>
    </div>}
    {u && <Modal title={u.isNew ? 'Add user' : 'Edit user'} onClose={() => setU(null)} footer={<>{!u.isNew && <button className="btn danger" style={{ marginRight: 'auto' }} onClick={() => { update((d) => { d.users = d.users.filter((x) => x.id !== u.id); }); setU(null); toast('User removed'); }}>Remove</button>}<button className="btn" onClick={() => setU(null)}>Cancel</button><button className="btn primary" onClick={() => { if (!u.name || !u.email) return toast('Enter name and email'); const { isNew, ...rec } = u; update((d) => { d.users = isNew ? [...d.users, rec] : d.users.map((x) => (x.id === rec.id ? rec : x)); }); setU(null); toast(isNew ? 'User added. They get an email to set their password.' : 'User saved'); }}>Save</button></>}>
      <Field label="Name"><input value={u.name} onChange={(e) => setU({ ...u, name: e.target.value })} autoFocus /></Field>
      <Field label="Email" hint="They sign in with this email"><input type="email" value={u.email} onChange={(e) => setU({ ...u, email: e.target.value })} /></Field>
      <Field label="What can they see?"><select value={u.role} onChange={(e) => setU({ ...u, role: e.target.value })}>{Object.keys(ROLES).map((r) => <option key={r} value={r}>{ROLES[r]}</option>)}</select></Field>
      <label style={{ display: 'flex', gap: 10, alignItems: 'center' }}><input type="checkbox" checked={u.active} onChange={(e) => setU({ ...u, active: e.target.checked })} style={{ width: 20, height: 20, accentColor: 'var(--accent)' }} />Allowed to sign in</label>
    </Modal>}
  </div>;
}
export const ROLES = { Admin: 'Everything + settings', HR: 'Staff, papers, hiring, sites', Finance: 'Invoices, salaries, costs', Site: 'Sites and staff only' };
export const CAN = { Admin: ['home', 'people', 'renewals', 'training', 'hiring', 'sites', 'invoices', 'finance', 'settings', 'help'], HR: ['home', 'people', 'renewals', 'training', 'hiring', 'sites', 'help'], Finance: ['home', 'invoices', 'finance', 'help'], Site: ['home', 'people', 'sites', 'help'] };

// ---------------- Help & request a change ----------------
export function Help({ db, update, toast }) {
  const [f, setF] = React.useState({ what: '', why: '' });
  return <div className="page">
    <div className="ph"><div><h1>Help &amp; requests</h1><p>Ask us for a change or a new feature. We reply within one working day.</p></div></div>
    <div className="two">
      <div className="card pad wide" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h2 style={{ fontSize: 19 }}>Request a change</h2>
        <Field label="What would you like?"><textarea value={f.what} onChange={(e) => setF({ ...f, what: e.target.value })} placeholder="e.g. Add a column for helmet size in Staff" /></Field>
        <Field label="Why do you need it? (optional)"><textarea value={f.why} onChange={(e) => setF({ ...f, why: e.target.value })} /></Field>
        <div><button className="btn primary" onClick={() => { if (!f.what.trim()) return toast('Describe the change'); update((d) => { d.requests = [{ id: uid('r'), ...f, date: isoToday(), status: 'Received' }, ...(d.requests || [])]; }); setF({ what: '', why: '' }); toast('Request sent. We will get back to you.'); }}>Send request</button></div>
      </div>
      <div className="narrow"><div className="card pad"><h2 style={{ fontSize: 19, marginBottom: 12 }}>Your requests</h2>
        {(db.requests || []).length ? db.requests.map((r) => <div key={r.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--line-2)' }}><b style={{ fontWeight: 600 }}>{r.what}</b><div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>{fmtDate(r.date)} · <Tag tone="blue">{r.status}</Tag></div></div>) : <Empty>No requests yet.</Empty>}
      </div></div>
    </div>
  </div>;
}
