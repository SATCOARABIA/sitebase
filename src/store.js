// SiteBase demo data store — sample data kept in the browser (localStorage).
// When the real database is added, only this file changes: the screens stay the same.
const KEY = 'sitebase-demo-v1';

const iso = (d) => d.toISOString().slice(0, 10);
const addDays = (n) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return iso(d); };

export function sampleData() {
  const sites = [
    { id: 's1', name: 'Ruwais Plant Upgrade', customer: 'Northgate Energy', location: 'Ruwais' },
    { id: 's2', name: 'Al Dhafra Data Centre', customer: 'BlueLine Utilities', location: 'Al Dhafra' },
    { id: 's3', name: 'Sweihan Water Works', customer: 'Crescent EPC', location: 'Sweihan' },
    { id: 's4', name: 'Fujairah Terminal', customer: 'Northgate Energy', location: 'Fujairah' },
  ];
  const D = (type, number, days) => ({ type, number, expiry: addDays(days) });
  const T = (name, days) => ({ name, expiry: addDays(days) });
  const mk = (n, name, designation, nat, status, siteId, joined, docs, trainings, salary) => ({
    id: 'e' + n, empNo: 'EMP-' + String(n).padStart(3, '0'), name, designation, nationality: nat,
    phone: '+971 50 ' + String(1000000 + n * 7919).slice(0, 7), email: '', joinDate: addDays(-joined), status, siteId,
    salary, docs, trainings, history: siteId ? [{ siteId, from: addDays(-Math.min(joined, 60)), to: null }] : [],
    emergency: { name: '', relation: '', phone: '' },
  });
  const employees = [
    mk(1, 'Ravi Kumar', 'Scaffolder', 'India', 'On site', 's2', 120, [D('Passport', 'P8812331', 900), D('Emirates ID', '784-1990-1234567-1', 400), D('Work permit', 'WP-55121', 300)], [T('Scaffolding erection', -7)], 2200),
    mk(2, 'Arjun Hegde', 'Scaffolder', 'India', 'On site', 's2', 110, [D('Passport', 'P7712009', 1200), D('Emirates ID', '784-1991-2234567-2', 380), D('Work permit', 'WP-55122', 290)], [T('Scaffolding erection', 5)], 2200),
    mk(3, 'Sunil Mehta', 'Pipe fitter', 'India', 'On site', 's1', 300, [D('Passport', 'P6619087', 700), D('Emirates ID', '784-1988-3234567-3', 24), D('Work permit', 'WP-55010', 210)], [T('H2S awareness', 140)], 2600),
    mk(4, 'Bhavesh Nair', 'Fabricator', 'India', 'On site', 's1', 280, [D('Passport', 'P5512399', 1500), D('Emirates ID', '784-1987-4234567-4', 500), D('Site gate pass', 'GP-120027', 40)], [T('Working at height', 210)], 2500),
    mk(5, 'Ramesh Thapa', 'Scaffolder', 'Nepal', 'In camp', null, 22, [D('Passport', 'NP0091234', 2000), D('Emirates ID', '784-2000-5234567-5', 700)], [], 2000),
    mk(6, 'Bikash Rai', 'Scaffolder', 'Nepal', 'In camp', null, 22, [D('Passport', 'NP0091255', 2100), D('Emirates ID', '784-2001-6234567-6', 710)], [], 2000),
    mk(7, 'Imran Ali', 'Scaffolder', 'Pakistan', 'In camp', null, 22, [D('Passport', 'PK1209933', 1800), D('Emirates ID', '784-1992-7234567-7', 705)], [], 2000),
    mk(8, 'Dipak Gurung', 'Scaffolder', 'Nepal', 'In camp', null, 22, [D('Passport', 'NP0091302', 1900), D('Emirates ID', '784-1995-8234567-8', 708)], [], 2000),
    mk(9, 'Manoj Yadav', 'Pipe fabricator', 'India', 'On site', 's3', 200, [D('Passport', 'P4419921', 600), D('Emirates ID', '784-1993-9234567-9', 330), D('Medical fitness', 'MF-8812', 11)], [T('Confined space', 60)], 2400),
    mk(10, 'Karthik Raja', 'Piping supervisor', 'India', 'On site', 's3', 150, [D('Passport', 'P3319922', 1300), D('Emirates ID', '784-1985-1034567-1', 610)], [T('Supervisor safety', 300)], 7500),
    mk(11, 'Anil Sharma', 'Planning engineer', 'India', 'Office', null, 360, [D('Passport', 'P2219923', 1100), D('Emirates ID', '784-1984-1134567-2', 90)], [], 9500),
    mk(12, 'Fatima Noor', 'HR & admin', 'India', 'Office', null, 240, [D('Passport', 'P1119924', 1400), D('Emirates ID', '784-1996-1234567-3', 450)], [], 4500),
    mk(13, 'Hari Bahadur', 'Scaffolder', 'Nepal', 'On site', 's4', 90, [D('Passport', 'NP0081111', 1600), D('Emirates ID', '784-1990-1334567-4', 600), D('Site gate pass', 'GP-121195', 47)], [T('Scaffolding erection', 25)], 2100),
    mk(14, 'Saleem Khan', 'Rigger', 'Pakistan', 'On site', 's4', 95, [D('Passport', 'PK0012231', 1000), D('Emirates ID', '784-1989-1434567-5', 520)], [T('Rigging & slinging', 70)], 2300),
  ];
  const candidates = [
    { id: 'c1', name: 'Manoj Mochi', position: 'Scaffolder', stage: 0, started: addDays(-16), phone: '+91 98 4512 0011', source: 'Website', notes: '' },
    { id: 'c2', name: 'Irfan Mansuri', position: 'Scaffolder', stage: 0, started: addDays(-16), phone: '+91 97 1122 4455', source: 'Walk-in', notes: '' },
    { id: 'c3', name: 'Shekh Intaj', position: 'Scaffolder', stage: 1, started: addDays(-12), phone: '+91 93 2211 7788', source: 'Agent', notes: 'Interview booked' },
    { id: 'c4', name: 'Ehraz Ali', position: 'Piping engineer', stage: 2, started: addDays(-34), phone: '+91 90 1100 2233', source: 'Website', notes: 'Offer sent, waiting reply' },
    { id: 'c5', name: 'Prakash Lama', position: 'Rigger', stage: 3, started: addDays(-41), phone: '+977 98 0011 2233', source: 'Agent', notes: 'Visa applied' },
  ];
  const invoices = [
    { id: 'i1', no: 'INV-0141', customer: 'Northgate Energy', siteId: 's1', date: addDays(-70), due: addDays(-40), amount: 24024, paid: 0 },
    { id: 'i2', no: 'INV-0148', customer: 'Northgate Energy', siteId: 's1', date: addDays(-43), due: addDays(-13), amount: 28875, paid: 0 },
    { id: 'i3', no: 'INV-0152', customer: 'BlueLine Utilities', siteId: 's2', date: addDays(-38), due: addDays(-8), amount: 66950, paid: 66950 },
    { id: 'i4', no: 'INV-0155', customer: 'Crescent EPC', siteId: 's3', date: addDays(-20), due: addDays(10), amount: 41280, paid: 0 },
    { id: 'i5', no: 'INV-0157', customer: 'BlueLine Utilities', siteId: 's2', date: addDays(-8), due: addDays(22), amount: 63268, paid: 0 },
    { id: 'i6', no: 'INV-0159', customer: 'Northgate Energy', siteId: 's4', date: addDays(-2), due: addDays(28), amount: 2541, paid: 0 },
  ];
  const bills = [
    { id: 'b1', supplier: 'Camp accommodation', no: 'GP-2231', date: addDays(-9), amount: 9800, approved: false },
    { id: 'b2', supplier: 'Transport (buses)', no: 'TR-118', date: addDays(-6), amount: 5420, approved: false },
    { id: 'b3', supplier: 'PPE & safety gear', no: 'PP-0442', date: addDays(-3), amount: 3200, approved: false },
  ];
  const tasks = [
    { id: 't1', title: 'Renew trade licence', who: 'Office team', due: addDays(10), done: false },
    { id: 't2', title: 'Send this month’s timesheets', who: 'Site team', due: addDays(15), done: false },
    { id: 't3', title: 'Insurance renewal', who: 'HR', due: addDays(-2), done: true },
  ];
  return {
    company: { name: 'Your Company', short: 'YC', logo: '', accent: '#2558D6' },
    alerts: { soon: 30, upcoming: 60, campDays: 7 },
    users: [
      { id: 'u1', name: 'Sara Ahmed', email: 'admin@yourcompany.com', role: 'Admin', active: true },
      { id: 'u2', name: 'Fatima Noor', email: 'hr@yourcompany.com', role: 'HR', active: true },
      { id: 'u3', name: 'Accounts', email: 'accounts@yourcompany.com', role: 'Finance', active: true },
    ],
    me: null,
    sites, employees, candidates, invoices, bills, tasks,
    requests: [],
  };
}

export function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.employees) return s; } catch (e) {}
  return sampleData();
}
export function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
export function reset() { try { localStorage.removeItem(KEY); } catch (e) {} return sampleData(); }

// ---- helpers ----
export const today = () => { const d = new Date(); d.setHours(12, 0, 0, 0); return d; };
export const daysTo = (isoDate) => { if (!isoDate) return null; const d = new Date(isoDate + 'T12:00:00'); return Math.round((d - today()) / 86400000); };
export const fmtDate = (isoDate) => isoDate ? new Date(isoDate + 'T12:00:00').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
export const fmtShort = (isoDate) => isoDate ? new Date(isoDate + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '—';
export const money = (n) => 'AED ' + Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 0 });
export const initials = (name) => (name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
export const uid = (p) => p + Math.random().toString(36).slice(2, 9);
export const isoToday = () => iso(today());

// Plain-language expiry status
export function expiryTag(isoDate, a) {
  const n = daysTo(isoDate);
  if (n === null) return { tone: '', text: 'No date' };
  if (n < 0) return { tone: 'red', text: `Expired ${-n} day${n === -1 ? '' : 's'} ago`, n };
  if (n === 0) return { tone: 'red', text: 'Expires today', n };
  if (n <= 7) return { tone: 'amber', text: `${n} day${n === 1 ? '' : 's'} left`, n };
  if (n <= a.soon) return { tone: 'amber', text: `${n} days left`, n };
  if (n <= a.upcoming) return { tone: 'blue', text: `${n} days left`, n };
  return { tone: 'green', text: 'Valid', n };
}

// Every document + training that needs renewing within the "upcoming" window
export function renewals(s) {
  const out = [];
  s.employees.forEach((e) => {
    (e.docs || []).forEach((d, i) => { const n = daysTo(d.expiry); if (n !== null && n <= s.alerts.upcoming) out.push({ kind: 'doc', idx: i, emp: e, what: d.type, expiry: d.expiry, n }); });
    (e.trainings || []).forEach((t, i) => { const n = daysTo(t.expiry); if (n !== null && n <= s.alerts.upcoming) out.push({ kind: 'training', idx: i, emp: e, what: t.name + ' (training)', expiry: t.expiry, n }); });
  });
  return out.sort((a, b) => a.n - b.n);
}
export const invBalance = (i) => Math.max(0, (i.amount || 0) - (i.paid || 0));
export const invStatus = (i) => {
  if (invBalance(i) === 0) return { tone: 'green', text: 'Paid' };
  const n = daysTo(i.due);
  if (n < 0) return { tone: 'red', text: `Overdue ${-n} days` };
  if (n <= 7) return { tone: 'amber', text: `Due in ${n} days` };
  return { tone: 'blue', text: `Due ${fmtShort(i.due)}` };
};
export const STAGES = ['CV received', 'Interview', 'Offer sent', 'Visa', 'Arriving'];
export const STAGE_NEXT = ['Book interview', 'Send offer', 'Start visa', 'Book flight', 'Mark as joined'];
