import initSqlJs from 'sql.js';
import { FIXTURE_SQL } from './src/fixtures/data.ts';

const SQL = await initSqlJs();
const db = new SQL.Database();
db.run(FIXTURE_SQL);
const q = (s: string) => {
  const r = db.exec(s);
  return r.length ? r[0]!.values : [];
};
const show = (label: string, s: string) => console.log(label.padEnd(30), JSON.stringify(q(s)));

for (const t of [
  'plans',
  'customers',
  'subscriptions',
  'invoices',
  'agents',
  'tickets',
  'ticket_messages',
  'events',
])
  show(t, `SELECT count(*) FROM ${t}`);
console.log('--- design rules ---');
show('subs active', 'SELECT count(*) FROM subscriptions WHERE cancelled_at IS NULL');
show('subs cancelled', 'SELECT count(*) FROM subscriptions WHERE cancelled_at IS NOT NULL');
show('tickets no agent', 'SELECT count(*) FROM tickets WHERE agent_id IS NULL');
show('tickets unresolved', 'SELECT count(*) FROM tickets WHERE resolved_at IS NULL');
show(
  'cust 0 subs',
  'SELECT count(*) FROM customers c WHERE NOT EXISTS (SELECT 1 FROM subscriptions s WHERE s.customer_id=c.id)',
);
show(
  'cust 2+ subs',
  'SELECT count(*) FROM (SELECT customer_id FROM subscriptions GROUP BY customer_id HAVING count(*)>=2)',
);
show('trailing space countries', 'SELECT count(*) FROM customers WHERE country <> rtrim(country)');
show(
  'bad issue dates',
  'SELECT id, issued_at FROM invoices WHERE issued_at <> date(issued_at) OR date(issued_at) IS NULL',
);
show('resolved<opened', 'SELECT count(*) FROM tickets WHERE resolved_at < opened_at');
show('status counts', 'SELECT status, count(*) FROM customers GROUP BY status');
show('invoices unpaid', 'SELECT count(*) FROM invoices WHERE paid_at IS NULL');
show('signup range', 'SELECT min(signup_date), max(signup_date) FROM customers');
show('issued range', 'SELECT min(issued_at), max(issued_at) FROM invoices');
show('events range', 'SELECT min(occurred_at), max(occurred_at) FROM events');
show(
  'subs with no invoice',
  'SELECT count(*) FROM subscriptions s WHERE NOT EXISTS (SELECT 1 FROM invoices i WHERE i.subscription_id=s.id)',
);
show(
  'amount mismatch',
  'SELECT count(*) FROM invoices i JOIN subscriptions s ON s.id=i.subscription_id JOIN plans p ON p.id=s.plan_id WHERE i.amount <> p.monthly_price',
);
show(
  'agent hired after ticket',
  'SELECT count(*) FROM tickets t JOIN agents a ON a.id=t.agent_id WHERE a.hired_at > date(t.opened_at)',
);
show(
  'agent msgs on unassigned',
  "SELECT count(*) FROM ticket_messages m JOIN tickets t ON t.id=m.ticket_id WHERE t.agent_id IS NULL AND m.author='agent'",
);
show('distinct countries', 'SELECT count(DISTINCT country) FROM customers');
show('distinct trimmed countries', 'SELECT count(DISTINCT trim(country)) FROM customers');
show(
  'monthly revenue tail',
  "SELECT strftime('%Y-%m', issued_at) m, count(*), sum(amount) FROM invoices GROUP BY m ORDER BY m DESC LIMIT 4",
);
show(
  'ids climb with time (customers)',
  'SELECT count(*) FROM customers a JOIN customers b ON b.id = a.id + 1 WHERE b.signup_date < a.signup_date',
);
show(
  'ids climb with time (tickets)',
  'SELECT count(*) FROM tickets a JOIN tickets b ON b.id = a.id + 1 WHERE b.opened_at < a.opened_at',
);
show(
  'ids climb with time (events)',
  'SELECT count(*) FROM events a JOIN events b ON b.id = a.id + 1 WHERE b.occurred_at < a.occurred_at',
);
console.log('export bytes', db.export().length);
