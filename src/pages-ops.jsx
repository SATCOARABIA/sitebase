import React from 'react';
import { Icon, Tag, Who, Drawer, Modal, Field, Empty, downloadCsv } from './ui.jsx';
import { fmtDate, fmtShort, daysTo, uid, isoToday, money, STAGES, STAGE_NEXT, invBalance, invStatus } from './store.js';
import { siteName } from './pages-people.jsx';

// ---------------- Hiring ----------------
export function Hiring({ db, update, toast }) {
  const [edit, setEdit] = React.useState(null);
  const [view, setView] = React.useState('Board');
  const move = (c, dir) => update((d) => { d.candidates = d.candidates.map((x) => (x.id === c.id ? { ...x, stage: Math.max(0, Math.min(4, x.stage + dir)) } : x)); });
  const join = (c) => {
    update((d) => {
      d.candidates = d.candidates.filter((x) => x.id !== c.id);
      d.employees.push({ id: uid('e'), empNo: 'EMP-' + String(d.employees.length + 1).padStart(3, '0'), name: c.name, designation: c.position, nationality: '', phone: c.phone, email: '', joinDate: isoToday(), status: 'In camp', siteId: null, salary: 0, docs: [], trainings: [], history: [], emergency: {} });
    });
    toast(c.name + ' joined. Now in Staff, waiting in camp.');
  };
  const age = (c) => { const n = -daysTo(c.started); return n + ' day' + (n === 1 ? '' : 's'); };
  return <div className="page">
    <div className="ph"><div><h1>Hiring</h1><p>Every candidate from CV to arrival. Move them one step at a time.</p></div>
      <div className="acts"><button className={'pill' + (view === 'Board' ? ' on' : '')} onClick={() => setView('Board')}>Board</button><button className={'pill' + (view === 'List' ? ' on' : '')} onClick={() => setView('List')}>List</button><button className="btn primary" onClick={() => setEdit({})}><Icon name="plus" size={18} />Add candidate</button></div></div>
    {view === 'Board' ? <div className="board">{STAGES.map((s, i) => { const cs = db.candidates.filter((c) => c.stage === i); return <div className="col" key={s}>
      <h3><span>{i + 1}. {s}</span><span>{cs.length}</span></h3>
      {cs.map((c) => <div className="cand" key={c.id} onDoubleClick={() => setEdit(c)} title="Double-click to open">
        <b>{c.name}</b><span>{c.position}</span><span>Started {fmtShort(c.started)} · {age(c)}</span>
        <div className="row">{i > 0 ? <button className="btn sm ghost" onClick={() => move(c, -1)} aria-label="Move back">←</button> : <span />}
          {i < 4 ? <button className="btn sm" onClick={() => move(c, 1)}>{STAGE_NEXT[i]} →</button> : <button className="btn sm primary" onClick={() => join(c)}>Mark as joined</button>}</div>
      </div>)}
      {!cs.length && <div style={{ fontSize: 13, color: 'var(--muted)', textAlign: 'center', padding: 10 }}>No one here</div>}
    </div>; })}</div>
    : <div className="card"><div className="tbl-wrap"><table className="t"><thead><tr><th style={{ width: '32%' }}>Candidate</th><th style={{ width: '20%' }}>Step</th><th style={{ width: '22%' }}>Started</th><th style={{ width: '26%' }}>Next step</th></tr></thead>
      <tbody>{db.candidates.slice().sort((a, b) => a.started < b.started ? -1 : 1).map((c) => <tr key={c.id} onDoubleClick={() => setEdit(c)}><td><Who name={c.name} sub={c.position} /></td><td><Tag tone={c.stage >= 2 ? 'blue' : ''}>{STAGES[c.stage]}</Tag></td><td>{fmtDate(c.started)}<span className="sub2">{age(c)} ago</span></td><td><button className="btn sm" onClick={() => c.stage < 4 ? move(c, 1) : join(c)}>{STAGE_NEXT[c.stage]} →</button></td></tr>)}</tbody></table></div></div>}
    {edit && <CandidateDrawer c={edit} onClose={() => setEdit(null)} update={update} toast={toast} />}
  </div>;
}
function CandidateDrawer({ c, onClose, update, toast }) {
  const isNew = !c.id;
  const [f, setF] = React.useState(isNew ? { id: uid('c'), name: '', position: '', stage: 0, started: isoToday(), phone: '', source: 'Website', notes: '' } : { ...c });
  const set = (k, v) => setF((o) => ({ ...o, [k]: v }));
  const saveIt = () => { if (!f.name.trim()) return toast('Please enter the name'); update((d) => { d.candidates = isNew ? [...d.candidates, f] : d.candidates.map((x) => (x.id === f.id ? f : x)); }); toast('Saved'); onClose(); };
  const del = () => { if (!confirm('Remove ' + f.name + '?')) return; update((d) => { d.candidates = d.candidates.filter((x) => x.id !== f.id); }); toast('Candidate removed'); onClose(); };
  return <Drawer title={isNew ? 'Add candidate' : f.name} sub={isNew ? '' : 'Started ' + fmtDate(f.started)} onClose={onClose}
    footer={<>{!isNew && <button className="btn danger" style={{ marginRight: 'auto' }} onClick={del}>Remove</button>}<button className="btn" onClick={onClose}>Cancel</button><button className="btn primary" onClick={saveIt}>Save</button></>}>
    <div className="grid2">
      <Field label="Full name" full><input value={f.name} onChange={(e) => set('name', e.target.value)} autoFocus /></Field>
      <Field label="Job applied for"><input value={f.position} onChange={(e) => set('position', e.target.value)} /></Field>
      <Field label="Step"><select value={f.stage} onChange={(e) => set('stage', Number(e.target.value))}>{STAGES.map((s, i) => <option key={s} value={i}>{i + 1}. {s}</option>)}</select></Field>
      <Field label="Started on"><input type="date" value={f.started} onChange={(e) => set('started', e.target.value)} /></Field>
      <Field label="Phone"><input value={f.phone} onChange={(e) => set('phone', e.target.value)} /></Field>
      <Field label="Came from"><select value={f.source} onChange={(e) => set('source', e.target.value)}>{['Website', 'Agent', 'Walk-in', 'Referral'].map((s) => <option key={s}>{s}</option>)}</select></Field>
      <Field label="Notes" full><textarea value={f.notes} onChange={(e) => set('notes', e.target.value)} /></Field>
    </div>
  </Drawer>;
}

// ---------------- Sites & deployment ----------------
export function Sites({ db, update, toast, open }) {
  const [send, setSend] = React.useState(null); // list of employee ids to send
  const [siteEdit, setSiteEdit] = React.useState(null);
  const waiting = db.employees.filter((e) => e.status === 'In camp');
  const [sel, setSel] = React.useState([]);
  const toggle = (id) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  return <div className="page">
    <div className="ph"><div><h1>Sites &amp; deployment</h1><p>Who is working where, and who is waiting to be sent.</p></div>
      <div className="acts"><button className="btn primary" onClick={() => setSiteEdit({})}><Icon name="plus" size={18} />Add site</button></div></div>
    <div className="card">
      <div className="card-h"><div><h2>Waiting in camp</h2><p>Joined but not on a site yet. Tick people, then send them together.</p></div>
        <button className="btn primary" disabled={!sel.length} onClick={() => setSend(sel)}>Send {sel.length || ''} to site</button></div>
      {waiting.length ? <div className="tbl-wrap"><table className="t"><thead><tr><th style={{ width: '6%' }}><span className="sr">Pick</span></th><th style={{ width: '38%' }}>Person</th><th style={{ width: '24%' }}>Joined</th><th style={{ width: '32%' }}>Waiting</th></tr></thead>
        <tbody>{waiting.map((e) => { const n = -daysTo(e.joinDate); return <tr key={e.id} onDoubleClick={() => open('emp', e)}><td onClick={(ev) => ev.stopPropagation()}><input type="checkbox" aria-label={'Pick ' + e.name} checked={sel.includes(e.id)} onChange={() => toggle(e.id)} style={{ width: 20, height: 20, accentColor: 'var(--accent)' }} /></td><td><Who name={e.name} sub={e.designation} /></td><td>{fmtDate(e.joinDate)}</td><td><Tag tone={n > db.alerts.campDays * 2 ? 'red' : n > db.alerts.campDays ? 'amber' : 'blue'}>{n} days</Tag></td></tr>; })}</tbody></table></div>
        : <Empty>Everyone who joined is on a site.</Empty>}
    </div>
    <div className="apps">{db.sites.map((s) => { const team = db.employees.filter((e) => e.status === 'On site' && e.siteId === s.id); return <div key={s.id} className="app" onDoubleClick={() => setSiteEdit(s)} title="Double-click to edit">
      <span className="ic" style={{ background: '#F2EEFC', color: '#6D3FC0' }}><Icon name="site" /></span>
      <b>{s.name}</b><span>{s.customer} · {s.location}</span>
      <span style={{ color: 'var(--text)', fontWeight: 600 }}>{team.length} working here</span>
      <span>{team.slice(0, 4).map((e) => e.name.split(' ')[0]).join(', ')}{team.length > 4 ? ' +' + (team.length - 4) : ''}</span>
    </div>; })}</div>
    {send && <SendModal db={db} ids={send} onClose={() => setSend(null)} onDone={(siteId, date) => {
      update((d) => { d.employees = d.employees.map((e) => send.includes(e.id) ? { ...e, status: 'On site', siteId, history: [...(e.history || []), { siteId, from: date, to: null }] } : e); });
      toast(send.length + (send.length === 1 ? ' person' : ' people') + ' sent to ' + siteName(db, siteId)); setSel([]); setSend(null);
    }} />}
    {siteEdit && <SiteModal s={siteEdit} onClose={() => setSiteEdit(null)} update={update} toast={toast} />}
  </div>;
}
function SendModal({ db, ids, onClose, onDone }) {
  const [site, setSite] = React.useState(db.sites[0]?.id || '');
  const [date, setDate] = React.useState(isoToday());
  return <Modal title={'Send ' + ids.length + ' to a site'} onClose={onClose} footer={<><button className="btn" onClick={onClose}>Cancel</button><button className="btn primary" disabled={!site} onClick={() => onDone(site, date)}>Send to site</button></>}>
    <Field label="Which site?"><select value={site} onChange={(e) => setSite(e.target.value)}>{db.sites.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.customer})</option>)}</select></Field>
    <Field label="Starting on"><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
  </Modal>;
}
function SiteModal({ s, onClose, update, toast }) {
  const isNew = !s.id; const [f, setF] = React.useState(isNew ? { id: uid('s'), name: '', customer: '', location: '' } : { ...s });
  return <Modal title={isNew ? 'Add site' : 'Edit site'} onClose={onClose} footer={<><button className="btn" onClick={onClose}>Cancel</button><button className="btn primary" onClick={() => { if (!f.name) return toast('Enter the site name'); update((d) => { d.sites = isNew ? [...d.sites, f] : d.sites.map((x) => (x.id === f.id ? f : x)); }); toast('Site saved'); onClose(); }}>Save</button></>}>
    <Field label="Site / project name"><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoFocus /></Field>
    <Field label="Customer"><input value={f.customer} onChange={(e) => setF({ ...f, customer: e.target.value })} /></Field>
    <Field label="Location"><input value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} /></Field>
  </Modal>;
}

// ---------------- Invoices ----------------
export function Invoices({ db, update, toast }) {
  const [f, setF] = React.useState('Not paid');
  const [edit, setEdit] = React.useState(null);
  const [cust, setCust] = React.useState('All customers');
  const customers = ['All customers', ...Array.from(new Set(db.invoices.map((i) => i.customer)))];
  const groups = { 'Not paid': (i) => invBalance(i) > 0, Overdue: (i) => invBalance(i) > 0 && daysTo(i.due) < 0, Paid: (i) => invBalance(i) === 0, All: () => true };
  const list = db.invoices.filter((i) => groups[f](i) && (cust === 'All customers' || i.customer === cust)).sort((a, b) => (a.due < b.due ? -1 : 1));
  const owed = db.invoices.filter((i) => cust === 'All customers' || i.customer === cust).reduce((s, i) => s + invBalance(i), 0);
  const overdue = db.invoices.filter((i) => (cust === 'All customers' || i.customer === cust) && invBalance(i) > 0 && daysTo(i.due) < 0).reduce((s, i) => s + invBalance(i), 0);
  return <div className="page">
    <div className="ph"><div><h1>Invoices</h1><p>What customers owe you, and when it is due.</p></div>
      <div className="acts"><button className="btn" onClick={() => downloadCsv('statement.csv', [['Invoice', 'Customer', 'Date', 'Due', 'Amount', 'Paid', 'Balance'], ...list.map((i) => [i.no, i.customer, i.date, i.due, i.amount, i.paid, invBalance(i)])])}><Icon name="download" size={18} />Download statement</button><button className="btn primary" onClick={() => setEdit({})}><Icon name="plus" size={18} />New invoice</button></div></div>
    <div className="kpis"><div className="kpi"><div className="l">Waiting to be paid</div><div className="v">{money(owed)}</div></div><div className={'kpi' + (overdue ? ' red' : '')}><div className="l">Overdue</div><div className="v">{money(overdue)}</div><div className="s">{overdue ? 'Send a reminder' : 'Nothing overdue'}</div></div></div>
    <div className="card">
      <div className="bar" style={{ paddingTop: 18 }}>
        <select className="field-s" aria-label="Customer" value={cust} onChange={(e) => setCust(e.target.value)}>{customers.map((c) => <option key={c}>{c}</option>)}</select>
        {Object.keys(groups).map((k) => <button key={k} className={'pill' + (f === k ? ' on' : '')} onClick={() => setF(k)}>{k}</button>)}</div>
      <div className="tbl-wrap"><table className="t"><thead><tr><th style={{ width: '16%' }}>Invoice</th><th style={{ width: '28%' }}>Customer</th><th style={{ width: '16%' }}>Due</th><th className="num" style={{ width: '18%' }}>Still to pay</th><th style={{ width: '22%' }}>Status</th></tr></thead>
        <tbody>{list.map((i) => { const s = invStatus(i); return <tr key={i.id} onDoubleClick={() => setEdit(i)}><td><b style={{ fontWeight: 600 }}>{i.no}</b><span className="sub2">{fmtDate(i.date)}</span></td><td>{i.customer}<span className="sub2">{siteName(db, i.siteId)}</span></td><td>{fmtDate(i.due)}</td><td className="num">{money(invBalance(i))}<span className="sub2">of {money(i.amount)}</span></td><td><Tag tone={s.tone}>{s.text}</Tag></td></tr>; })}</tbody></table>
        {!list.length && <Empty>No invoices here.</Empty>}</div>
    </div>
    {edit && <InvoiceDrawer db={db} inv={edit} onClose={() => setEdit(null)} update={update} toast={toast} />}
  </div>;
}
function InvoiceDrawer({ db, inv, onClose, update, toast }) {
  const isNew = !inv.id;
  const nextNo = 'INV-' + String(Math.max(0, ...db.invoices.map((i) => parseInt(i.no.replace(/\D/g, ''), 10) || 0)) + 1).padStart(4, '0');
  const [f, setF] = React.useState(isNew ? { id: uid('i'), no: nextNo, customer: '', siteId: '', date: isoToday(), due: '', amount: '', paid: 0 } : { ...inv });
  const set = (k, v) => setF((o) => ({ ...o, [k]: v }));
  const known = Array.from(new Set(db.invoices.map((i) => i.customer).concat(db.sites.map((s) => s.customer))));
  const saveIt = () => {
    if (!f.customer || !f.amount) return toast('Enter customer and amount');
    const typed = f.customer.trim(); const same = known.find((k) => k.toLowerCase().replace(/[^a-z]/g, '').startsWith(typed.toLowerCase().replace(/[^a-z]/g, '').slice(0, 8)) && k !== typed);
    const customer = same && confirm('"' + typed + '" looks like your existing customer "' + same + '".\n\nOK = use "' + same + '"\nCancel = keep what you typed') ? same : typed;
    const rec = { ...f, customer, amount: Number(f.amount) || 0, paid: Number(f.paid) || 0, due: f.due || new Date(new Date(f.date).getTime() + 30 * 864e5).toISOString().slice(0, 10) };
    update((d) => { d.invoices = isNew ? [...d.invoices, rec] : d.invoices.map((x) => (x.id === rec.id ? rec : x)); }); toast(isNew ? 'Invoice created' : 'Invoice saved'); onClose();
  };
  return <Drawer title={isNew ? 'New invoice' : f.no} sub={isNew ? '' : f.customer} onClose={onClose}
    footer={<>{!isNew && invBalance(f) > 0 && <button className="btn" style={{ marginRight: 'auto' }} onClick={() => set('paid', f.amount)}><Icon name="check" size={18} />Mark as paid</button>}<button className="btn" onClick={onClose}>Cancel</button><button className="btn primary" onClick={saveIt}>Save</button></>}>
    <div className="grid2">
      <Field label="Invoice number"><input value={f.no} onChange={(e) => set('no', e.target.value)} /></Field>
      <Field label="Customer" hint="Pick an existing customer so names stay the same"><input list="custs" value={f.customer} onChange={(e) => set('customer', e.target.value)} /></Field>
      <datalist id="custs">{known.map((k) => <option key={k} value={k} />)}</datalist>
      <Field label="Site"><select value={f.siteId} onChange={(e) => set('siteId', e.target.value)}><option value="">—</option>{db.sites.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field>
      <Field label="Invoice date"><input type="date" value={f.date} onChange={(e) => set('date', e.target.value)} /></Field>
      <Field label="Due date" hint="Empty = 30 days after invoice date"><input type="date" value={f.due} onChange={(e) => set('due', e.target.value)} /></Field>
      <Field label="Amount (AED, incl. VAT)"><input inputMode="decimal" value={f.amount} onChange={(e) => set('amount', e.target.value)} /></Field>
      <Field label="Amount received (AED)"><input inputMode="decimal" value={f.paid} onChange={(e) => set('paid', e.target.value)} /></Field>
    </div>
  </Drawer>;
}
