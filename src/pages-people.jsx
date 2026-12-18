import React from 'react';
import { Icon, Tag, Who, Drawer, Field, Empty, downloadCsv } from './ui.jsx';
import { fmtDate, daysTo, expiryTag, renewals, uid, isoToday, money } from './store.js';

const STATUS = ['On site', 'In camp', 'Office', 'On leave'];
const statusTone = { 'On site': 'green', 'In camp': 'amber', Office: 'blue', 'On leave': '' };

export function siteName(db, id) { const s = db.sites.find((x) => x.id === id); return s ? s.name : ''; }

// ---------------- Employee drawer (view + edit) ----------------
export function EmployeeDrawer({ db, update, toast, emp, onClose, startTab }) {
  const isNew = !emp;
  const [tab, setTab] = React.useState(startTab || 'Details');
  const [f, setF] = React.useState(() => emp ? JSON.parse(JSON.stringify(emp)) : {
    id: uid('e'), empNo: 'EMP-' + String(db.employees.length + 1).padStart(3, '0'), name: '', designation: '', nationality: '', phone: '', email: '',
    joinDate: isoToday(), status: 'In camp', siteId: null, salary: '', docs: [{ type: 'Passport', number: '', expiry: '' }, { type: 'Emirates ID', number: '', expiry: '' }], trainings: [], history: [], emergency: { name: '', relation: '', phone: '' },
  });
  const set = (k, v) => setF((o) => ({ ...o, [k]: v }));
  const setDoc = (list, i, k, v) => setF((o) => { const a = [...o[list]]; a[i] = { ...a[i], [k]: v }; return { ...o, [list]: a }; });
  const addRow = (list, row) => setF((o) => ({ ...o, [list]: [...o[list], row] }));
  const delRow = (list, i) => setF((o) => ({ ...o, [list]: o[list].filter((_, j) => j !== i) }));

  const saveIt = () => {
    if (!f.name.trim()) { setTab('Details'); toast('Please enter the name'); return; }
    update((d) => {
      const rec = { ...f, siteId: f.status === 'On site' ? f.siteId : null, salary: Number(f.salary) || 0 };
      const old = d.employees.find((x) => x.id === rec.id);
      if (old && old.siteId !== rec.siteId) {
        rec.history = (rec.history || []).map((h) => (h.to ? h : { ...h, to: isoToday() }));
        if (rec.siteId) rec.history.push({ siteId: rec.siteId, from: isoToday(), to: null });
      }
      d.employees = old ? d.employees.map((x) => (x.id === rec.id ? rec : x)) : [...d.employees, rec];
    });
    toast(isNew ? 'Employee added' : 'Changes saved'); onClose();
  };
  const remove = () => {
    if (!confirm('Remove ' + f.name + ' from the staff list?')) return;
    update((d) => { d.employees = d.employees.filter((x) => x.id !== f.id); }); toast('Employee removed'); onClose();
  };

  return (
    <Drawer title={isNew ? 'Add employee' : f.name} sub={isNew ? 'Fill in what you have now; you can add the rest later.' : f.empNo + ' · ' + (f.designation || '')} onClose={onClose}
      tabs={['Details', 'Documents', 'Training', 'Sites']} tab={tab} setTab={setTab}
      footer={<>{!isNew && <button className="btn danger" style={{ marginRight: 'auto' }} onClick={remove}>Remove</button>}<button className="btn" onClick={onClose}>Cancel</button><button className="btn primary" onClick={saveIt}>{isNew ? 'Add employee' : 'Save changes'}</button></>}>
      {tab === 'Details' && <div className="grid2">
        <Field label="Full name (as in passport)" full><input value={f.name} onChange={(e) => set('name', e.target.value)} autoFocus /></Field>
        <Field label="Employee number"><input value={f.empNo} onChange={(e) => set('empNo', e.target.value)} /></Field>
        <Field label="Job / trade"><input value={f.designation} onChange={(e) => set('designation', e.target.value)} placeholder="e.g. Scaffolder" /></Field>
        <Field label="Nationality"><input value={f.nationality} onChange={(e) => set('nationality', e.target.value)} /></Field>
        <Field label="Joining date"><input type="date" value={f.joinDate} onChange={(e) => set('joinDate', e.target.value)} /></Field>
        <Field label="Mobile number"><input value={f.phone} onChange={(e) => set('phone', e.target.value)} /></Field>
        <Field label="Email"><input type="email" value={f.email || ''} onChange={(e) => set('email', e.target.value)} /></Field>
        <Field label="Where is the person now?"><select value={f.status} onChange={(e) => set('status', e.target.value)}>{STATUS.map((s) => <option key={s}>{s}</option>)}</select></Field>
        {f.status === 'On site' && <Field label="Site"><select value={f.siteId || ''} onChange={(e) => set('siteId', e.target.value)}><option value="">Choose a site…</option>{db.sites.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field>}
        <Field label="Monthly salary (AED)"><input inputMode="numeric" value={f.salary} onChange={(e) => set('salary', e.target.value)} /></Field>
        <Field label="Emergency contact name"><input value={f.emergency?.name || ''} onChange={(e) => set('emergency', { ...f.emergency, name: e.target.value })} /></Field>
        <Field label="Emergency contact phone"><input value={f.emergency?.phone || ''} onChange={(e) => set('emergency', { ...f.emergency, phone: e.target.value })} /></Field>
      </div>}
      {tab === 'Documents' && <ListEditor rows={f.docs} cols={[['type', 'Document'], ['number', 'Number'], ['expiry', 'Expiry date', 'date']]} onChange={(i, k, v) => setDoc('docs', i, k, v)} onAdd={() => addRow('docs', { type: '', number: '', expiry: '' })} onDel={(i) => delRow('docs', i)} addLabel="Add document" db={db} />}
      {tab === 'Training' && <ListEditor rows={f.trainings} cols={[['name', 'Training'], ['expiry', 'Valid until', 'date']]} onChange={(i, k, v) => setDoc('trainings', i, k, v)} onAdd={() => addRow('trainings', { name: '', expiry: '' })} onDel={(i) => delRow('trainings', i)} addLabel="Add training" db={db} />}
      {tab === 'Sites' && (f.history?.length ? <table className="t" style={{ minWidth: 0 }}><thead><tr><th style={{ width: '50%' }}>Site</th><th style={{ width: '25%' }}>From</th><th style={{ width: '25%' }}>To</th></tr></thead><tbody>{f.history.slice().reverse().map((h, i) => <tr key={i} style={{ cursor: 'default' }}><td>{siteName(db, h.siteId)}</td><td>{fmtDate(h.from)}</td><td>{h.to ? fmtDate(h.to) : <Tag tone="green">Now</Tag>}</td></tr>)}</tbody></table> : <Empty>Not sent to any site yet.</Empty>)}
    </Drawer>
  );
}

function ListEditor({ rows, cols, onChange, onAdd, onDel, addLabel, db }) {
  return <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
    {rows.length === 0 && <Empty>Nothing added yet.</Empty>}
    {rows.map((r, i) => { const st = r.expiry ? expiryTag(r.expiry, db.alerts) : null; return (
      <div key={i} style={{ border: '1px solid var(--line)', borderRadius: 12, padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>{st ? <Tag tone={st.tone}>{st.text}</Tag> : <span />}<button className="btn sm ghost danger" onClick={() => onDel(i)}>Remove</button></div>
        <div className="grid2">{cols.map(([k, l, type]) => <Field key={k} label={l}><input type={type || 'text'} value={r[k] || ''} onChange={(e) => onChange(i, k, e.target.value)} /></Field>)}</div>
      </div>); })}
    <button className="btn" onClick={onAdd} style={{ alignSelf: 'flex-start' }}><Icon name="plus" size={18} />{addLabel}</button>
  </div>;
}

// ---------------- Staff list ----------------
export function People({ db, update, toast, open }) {
  const [q, setQ] = React.useState('');
  const [st, setSt] = React.useState('All');
  const list = db.employees.filter((e) => (st === 'All' || e.status === st) && (e.name + ' ' + e.empNo + ' ' + e.designation + ' ' + e.nationality).toLowerCase().includes(q.toLowerCase()));
  const count = (s) => db.employees.filter((e) => s === 'All' || e.status === s).length;
  return <div className="page">
    <div className="ph"><div><h1>Staff</h1><p>Everyone who works for you. Double-click a person to open them.</p></div>
      <div className="acts"><button className="btn" onClick={() => downloadCsv('staff.csv', [['Emp no', 'Name', 'Job', 'Nationality', 'Joined', 'Status', 'Site'], ...list.map((e) => [e.empNo, e.name, e.designation, e.nationality, e.joinDate, e.status, siteName(db, e.siteId)])])}><Icon name="download" size={18} />Download list</button><button className="btn primary" onClick={() => open('emp', null)}><Icon name="plus" size={18} />Add employee</button></div></div>
    <div className="card">
      <div className="bar" style={{ paddingTop: 18 }}>
        <input className="field-s" aria-label="Search staff" placeholder="Search name, number, job…" value={q} onChange={(e) => setQ(e.target.value)} />
        {['All', ...STATUS].map((s) => <button key={s} className={'pill' + (st === s ? ' on' : '')} onClick={() => setSt(s)}>{s} <b>{count(s)}</b></button>)}
      </div>
      <div className="tbl-wrap"><table className="t"><thead><tr><th style={{ width: '32%' }}>Person</th><th style={{ width: '18%' }}>Nationality</th><th style={{ width: '16%' }}>Joined</th><th style={{ width: '34%' }}>Where now</th></tr></thead>
        <tbody>{list.map((e) => <tr key={e.id} onDoubleClick={() => open('emp', e)} title="Double-click to open">
          <td><Who name={e.name} sub={e.designation + ' · ' + e.empNo} /></td><td>{e.nationality}</td><td>{fmtDate(e.joinDate)}</td>
          <td><Tag tone={statusTone[e.status]}>{e.status}</Tag> <span style={{ color: 'var(--muted)', fontSize: 14, marginLeft: 6 }}>{siteName(db, e.siteId)}</span></td></tr>)}</tbody></table>
        {!list.length && <Empty>No one matches. Try another search.</Empty>}</div>
    </div>
  </div>;
}

// ---------------- Papers to renew (documents + training) ----------------
export function Renewals({ db, open, only }) {
  const [f, setF] = React.useState('All');
  const all = renewals(db).filter((r) => !only || r.kind === only);
  const buckets = { All: () => true, Expired: (r) => r.n < 0, 'This week': (r) => r.n >= 0 && r.n <= 7, ['Within ' + db.alerts.soon + ' days']: (r) => r.n > 7 && r.n <= db.alerts.soon, ['Within ' + db.alerts.upcoming + ' days']: (r) => r.n > db.alerts.soon };
  const list = all.filter(buckets[f] || buckets.All);
  const title = only === 'training' ? 'Training' : 'Papers to renew';
  return <div className="page">
    <div className="ph"><div><h1>{title}</h1><p>{only === 'training' ? 'Safety and trade trainings that run out soon.' : 'Passports, IDs, work permits and gate passes that run out in the next ' + db.alerts.upcoming + ' days.'}</p></div>
      <div className="acts"><button className="btn" onClick={() => downloadCsv('renewals.csv', [['Name', 'Emp no', 'What', 'Expires', 'Days left'], ...list.map((r) => [r.emp.name, r.emp.empNo, r.what, r.expiry, r.n])])}><Icon name="download" size={18} />Download</button></div></div>
    <div className="card">
      <div className="bar" style={{ paddingTop: 18 }}>{Object.keys(buckets).map((k) => <button key={k} className={'pill' + (f === k ? ' on' : '')} onClick={() => setF(k)}>{k} <b>{all.filter(buckets[k]).length}</b></button>)}</div>
      <div className="tbl-wrap"><table className="t"><thead><tr><th style={{ width: '34%' }}>Person</th><th style={{ width: '28%' }}>What</th><th style={{ width: '16%' }}>Expires</th><th style={{ width: '22%' }}>Status</th></tr></thead>
        <tbody>{list.map((r, i) => { const t = expiryTag(r.expiry, db.alerts); return <tr key={i} onDoubleClick={() => open('emp', r.emp, r.kind === 'training' ? 'Training' : 'Documents')} title="Double-click to update">
          <td><Who name={r.emp.name} sub={r.emp.designation + ' · ' + r.emp.empNo} /></td><td>{r.what}</td><td>{fmtDate(r.expiry)}</td><td><Tag tone={t.tone}>{t.text}</Tag></td></tr>; })}</tbody></table>
        {!list.length && <Empty>Nothing to renew here.</Empty>}</div>
    </div>
  </div>;
}
