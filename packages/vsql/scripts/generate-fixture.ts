/**
 * Builds the course database, deterministically, from a seeded generator.
 *
 * The output is checked in as `src/fixtures/data.ts` and that file — not this
 * script — is what ships. Nothing is generated at run time, for the same reason
 * `vsh` fixtures carry fixed timestamps: a result table printed in a lesson has
 * to be the table the learner sees, byte for byte, on every machine and in
 * every CI run.
 *
 * Regenerate with `pnpm --filter @linuxguide/vsql fixture`. The checked-in file
 * is compared against a fresh run in `tests/determinism.test.ts`, so an edit
 * here that was never regenerated fails the build.
 *
 * The file is self-contained on purpose. It has no relative imports, so plain
 * `node` can run it through type stripping without a bundler or a build step.
 */

import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

/* -------------------------------------------------------------------------- */
/* Determinism                                                                 */
/* -------------------------------------------------------------------------- */

/** The only source of randomness. Change it and every row in the course moves. */
const SEED = 0x5150_1c04;

type Random = () => number;

/**
 * mulberry32: thirty-two bits of state, no dependencies, identical output on
 * every engine. The statistical quality is beside the point here — being able
 * to reproduce a row exactly is the whole requirement.
 */
function createRandom(seed: number): Random {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b_79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

/** An integer in `[min, max]`, both ends included. */
function int(random: Random, min: number, max: number): number {
  return min + Math.floor(random() * (max - min + 1));
}

function pick<T>(random: Random, items: readonly T[]): T {
  return items[Math.floor(random() * items.length)]!;
}

function chance(random: Random, probability: number): boolean {
  return random() < probability;
}

/** Picks from `[value, weight]` pairs. The weights need not sum to anything. */
function weighted<T>(random: Random, items: readonly (readonly [T, number])[]): T {
  let total = 0;
  for (const [, weight] of items) total += weight;
  let cursor = random() * total;
  for (const [value, weight] of items) {
    cursor -= weight;
    if (cursor < 0) return value;
  }
  return items[items.length - 1]![0];
}

/** Fisher-Yates, driven by the seeded generator so the order is fixed. */
function shuffle<T>(random: Random, items: readonly T[]): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    const swap = copy[index]!;
    copy[index] = copy[other]!;
    copy[other] = swap;
  }
  return copy;
}

/**
 * Sorts by a key and hands out ids 1..n in that order.
 *
 * Every table here is one a real application would append to, so its primary
 * key has to climb with time. A `tickets` table whose id 900 was opened before
 * id 1 would teach a learner to distrust the one column they can rely on, and
 * Chapter 7 leans on ids and timestamps agreeing.
 */
function renumber<T extends { id: number }>(items: readonly T[], key: (item: T) => string): T[] {
  const decorated = items.map((item, index) => ({ item, index, key: key(item) }));
  decorated.sort((left, right) => {
    if (left.key < right.key) return -1;
    if (left.key > right.key) return 1;
    return left.index - right.index;
  });
  return decorated.map((entry, index) => ({ ...entry.item, id: index + 1 }));
}

/* -------------------------------------------------------------------------- */
/* Dates                                                                       */
/* -------------------------------------------------------------------------- */

const MS_PER_DAY = 86_400_000;

/** The window the whole company's history sits in. */
const FIRST_DAY = toDay('2025-01-01');
const LAST_DAY = toDay('2026-06-30');

function toDay(iso: string): number {
  return Date.parse(`${iso}T00:00:00Z`) / MS_PER_DAY;
}

function fromDay(day: number): string {
  return new Date(day * MS_PER_DAY).toISOString().slice(0, 10);
}

/** SQLite's own text format for a timestamp: `YYYY-MM-DD HH:MM:SS`. */
function fromSecond(second: number): string {
  return new Date(second * 1_000).toISOString().slice(0, 19).replace('T', ' ');
}

function secondsOf(day: number, hour: number, minute: number, secondOfMinute: number): number {
  return day * 86_400 + hour * 3_600 + minute * 60 + secondOfMinute;
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/**
 * The real date a date that does not exist lands on.
 *
 * `Date.UTC` rolls an out-of-range day into the next month, and so does SQLite:
 * both read `2025-11-31` as the first of December. `tests/fixture.test.ts` pins
 * that agreement rather than assuming it.
 */
function rollForward(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number) as [number, number, number];
  return new Date(Date.UTC(year, month - 1, day)).toISOString().slice(0, 10);
}

/**
 * Adds whole months, clamping the day the way a billing system does: a
 * subscription that started on the 31st is invoiced on the 30th in November.
 */
function addMonths(iso: string, months: number): string {
  const [year, month, day] = iso.split('-').map(Number) as [number, number, number];
  const total = year * 12 + (month - 1) + months;
  const nextYear = Math.floor(total / 12);
  const nextMonth = total - nextYear * 12;
  const lastOfMonth = new Date(Date.UTC(nextYear, nextMonth + 1, 0)).getUTCDate();
  return `${nextYear}-${pad(nextMonth + 1)}-${pad(Math.min(day, lastOfMonth))}`;
}

/* -------------------------------------------------------------------------- */
/* The deliberate dirt                                                         */
/* -------------------------------------------------------------------------- */

/**
 * Chapter 9 lesson 4 is called "When the data is dirty", and it needs something
 * to find. Everything below is a fixture feature with a lesson attached, and
 * nothing else in this database is wrong by accident.
 */

/** How many `customers.country` values carry trailing spaces. */
const COUNTRIES_WITH_TRAILING_SPACE = 9;

/** One real company, entered twice, under two spellings. */
const DUPLICATE_COMPANY = ['Harborview Logistics', 'harborview logistics ltd.'] as const;

/** Where the two spellings sit, as customer ids. Far apart, and never adjacent. */
const DUPLICATE_IDS = [38, 292] as const;

/** The country both spellings of the duplicated company share. */
const DUPLICATE_COUNTRY = 'United States';

/** Reads as an id everywhere, and keeps the duplicate checks honest. */
function isDuplicateCompany(customerId: number): boolean {
  return DUPLICATE_IDS.some((id) => id === customerId);
}

/**
 * Calendar dates that do not exist. SQLite does not reject either one: it rolls
 * `2025-11-31` forward to December and `2026-02-30` to March, which is a better
 * lesson than an error would have been.
 */
const IMPOSSIBLE_ISSUE_DATES = ['2025-11-31', '2026-02-30'] as const;

/** How many tickets are recorded as resolved before they were opened. */
const TICKETS_RESOLVED_BEFORE_OPENED = 3;

/* -------------------------------------------------------------------------- */
/* Vocabulary                                                                  */
/* -------------------------------------------------------------------------- */

const COMPANY_STEMS = [
  'Northwind',
  'Bluepeak',
  'Kestrel',
  'Aldergate',
  'Marlow',
  'Vantage',
  'Brightline',
  'Cobalt',
  'Driftwood',
  'Everline',
  'Fernbrook',
  'Granite',
  'Harborview',
  'Ironwood',
  'Juniper',
  'Kingsley',
  'Larkspur',
  'Mistral',
  'Nordvik',
  'Orchard',
  'Pinewood',
  'Quarrybank',
  'Redwood',
  'Sablefin',
  'Thornbury',
  'Umberfield',
  'Verdant',
  'Westford',
  'Yarrow',
  'Zephyr',
  'Ashgrove',
  'Beacon',
  'Clearwater',
  'Dunmore',
  'Elmridge',
  'Foxglove',
  'Glenmoor',
  'Hollowell',
  'Inverleith',
  'Silverbirch',
] as const;

const COMPANY_TRADES = [
  'Analytics',
  'Logistics',
  'Systems',
  'Labs',
  'Health',
  'Media',
  'Robotics',
  'Foods',
  'Energy',
  'Capital',
  'Travel',
  'Studios',
  'Security',
  'Networks',
  'Retail',
  'Biotech',
  'Motors',
  'Textiles',
  'Marine',
  'Interiors',
] as const;

/** The stem the duplicated company uses, held back so that name is unique. */
const RESERVED_STEM = 'Harborview';

/** Weighted, so "which country has the most customers" is worth asking. */
const COUNTRIES = [
  ['United States', 90],
  ['United Kingdom', 48],
  ['Germany', 42],
  ['France', 28],
  ['Netherlands', 24],
  ['Canada', 22],
  ['Australia', 20],
  ['Sweden', 16],
  ['Spain', 15],
  ['Ireland', 13],
  ['Italy', 12],
  ['Poland', 11],
  ['Japan', 10],
  ['Singapore', 9],
  ['Brazil', 8],
  ['India', 8],
] as const;

const PLANS = [
  { id: 1, name: 'Free', price: 0 },
  { id: 2, name: 'Starter', price: 19 },
  { id: 3, name: 'Pro', price: 49 },
  { id: 4, name: 'Enterprise', price: 199 },
] as const;

/** The plan that is never invoiced, and the one used when a row must be. */
const FREE_PLAN_ID = 1;
const BILLED_PLAN_ID = 3;

/** Free is common as a landing plan, Enterprise rare. */
const PLAN_WEIGHTS = [
  [1, 14],
  [2, 40],
  [3, 33],
  [4, 13],
] as const;

const AGENTS = [
  { name: 'Ada Fenwick', team: 'Billing', hired: '2024-07-15' },
  { name: 'Marcus Oyelaran', team: 'Billing', hired: '2024-09-02' },
  { name: 'Priya Raghavan', team: 'Billing', hired: '2025-04-14' },
  { name: 'Tomas Lindqvist', team: 'Technical', hired: '2024-06-03' },
  { name: 'Hannah Beaumont', team: 'Technical', hired: '2024-08-19' },
  { name: 'Diego Salcedo', team: 'Technical', hired: '2025-01-13' },
  { name: 'Wei-Lin Chao', team: 'Technical', hired: '2025-09-08' },
  { name: 'Orla Brennan', team: 'Onboarding', hired: '2024-10-07' },
  { name: 'Samir Haddad', team: 'Onboarding', hired: '2025-02-24' },
  { name: 'Ingrid Moltke', team: 'Onboarding', hired: '2025-11-03' },
  { name: 'Rosa Villanueva', team: 'Escalations', hired: '2024-06-17' },
  { name: 'Jonah Adeyemi', team: 'Escalations', hired: '2026-03-02' },
] as const;

const TICKET_SUBJECTS = [
  'Cannot log in after password reset',
  'Invoice charged twice this month',
  'Export to CSV times out on large reports',
  'How do I add a second billing contact?',
  'API returns 401 with a valid key',
  'Weekly digest email never arrives',
  'Request to downgrade before renewal',
  'Data import stopped at 40 percent',
  'Two-factor codes are rejected',
  'Need a copy of last year invoices',
  'Dashboard shows yesterday numbers',
  'Webhook deliveries failing since Tuesday',
  'Cannot remove a deactivated user',
  'Report totals do not match the export',
  'Renewal date looks wrong on the account',
  'Please cancel our subscription',
  'Seat count is higher than our team size',
  'Timezone on scheduled reports is off by one hour',
  'Attachment upload fails over 10 MB',
  'Single sign-on redirect loops',
  'Missing data for the first week of the month',
  'Account locked after failed logins',
  'Request for a signed security questionnaire',
  'Charge appeared on an old card',
  'Search returns no results for known records',
  'Notification settings reset themselves',
  'Cannot invite a colleague with a plus address',
  'Refund request for an unused month',
] as const;

/** The first message on a ticket is always the customer reporting something. */
const CUSTOMER_OPENINGS = [
  'Hi, this started yesterday afternoon and it is blocking the team.',
  'We have hit a problem this morning and would like some help with it.',
  'This has happened twice this week now, so I am reporting it properly.',
  'Could someone take a look at our account? Something is not right.',
  'Raising this on behalf of our finance team, who spotted it first.',
  'I have searched the help pages and could not find an answer.',
  'Apologies if this is the wrong place to ask about it.',
  'We noticed this while closing the month and it worries us.',
  'Our whole team is affected, so I am marking it as urgent.',
  'This may be our own setup, but I would like a second opinion.',
  'A colleague suggested I write in rather than keep guessing.',
  'Small thing, but it has been bothering us for a fortnight.',
  'We are new here, so this may be something obvious we missed.',
  'Following up on a chat from last week that never got an answer.',
] as const;

const CUSTOMER_REPLIES = [
  'Thanks for the quick reply. I tried that and it did not change anything.',
  'Here is the request id from our logs, in case that helps.',
  'We are seeing it on two different accounts, so it is not just me.',
  'Any update on this? Our month end is on Friday.',
  'That worked, thank you. Closing this from our side.',
  'I have attached a screenshot of what we see.',
  'It works in a private window, so it may be a cache problem.',
  'We would rather not change the plan until this is sorted.',
  'Understood. Could you confirm what the charge covers?',
  'No rush, but we would like an answer before the renewal.',
  'I can reproduce it every time by refreshing the report.',
  'Our finance team needs this in writing, if that is possible.',
  'Sorry for the delay, we were waiting on our own IT team.',
  'That is not quite what I meant. Let me try to explain again.',
  'Confirmed on our side too. Thanks for looking into it.',
] as const;

const AGENT_REPLIES = [
  'Thanks for getting in touch. I am looking at the account now.',
  'I can see the failed requests in our logs and I am checking why.',
  'Could you tell me which browser and version you are using?',
  'I have raised this with the engineering team and will update you.',
  'A fix went out this morning. Could you try once more?',
  'I have applied a credit to the account for the duplicate charge.',
  'This is expected behaviour, and here is why it works that way.',
  'I have reset the session, so signing in should work now.',
  'Apologies for the wait. The queue has been busy this week.',
  'I am closing this as resolved, but reply here to reopen it.',
  'Your export is ready and the link is on the reports page.',
  'I have moved this to the billing team, who own that setting.',
  'The renewal date has been corrected on the subscription.',
  'Could you confirm the email address you are inviting?',
] as const;

const EVENT_NAMES = [
  ['login', 260],
  ['report_viewed', 180],
  ['search_performed', 120],
  ['report_exported', 95],
  ['api_call', 88],
  ['file_uploaded', 60],
  ['invite_sent', 42],
  ['settings_changed', 38],
  ['password_reset', 26],
  ['webhook_failed', 22],
  ['payment_failed', 16],
  ['plan_upgraded', 12],
  ['plan_downgraded', 8],
  ['trial_started', 8],
  ['account_deleted', 4],
] as const;

const PRIORITIES = [
  ['low', 25],
  ['normal', 45],
  ['high', 22],
  ['urgent', 8],
] as const;

/* -------------------------------------------------------------------------- */
/* The schema                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Foreign keys are declared but not switched on. SQLite leaves
 * `PRAGMA foreign_keys` off by default, and the course has to show the learner
 * the database everyone else gets rather than a tuned one. The declarations
 * still earn their place: Chapter 9 reads relationships out of `sqlite_master`.
 *
 * There are no secondary indexes. Chapter 10 lesson 2 adds the first one and
 * measures what changed, which needs a table that has none.
 */
const SCHEMA = `CREATE TABLE plans (
  id            INTEGER PRIMARY KEY,
  name          TEXT NOT NULL,
  monthly_price REAL NOT NULL
);

CREATE TABLE customers (
  id          INTEGER PRIMARY KEY,
  company     TEXT NOT NULL,
  country     TEXT NOT NULL,
  signup_date TEXT NOT NULL,
  status      TEXT NOT NULL
);

CREATE TABLE subscriptions (
  id           INTEGER PRIMARY KEY,
  customer_id  INTEGER NOT NULL REFERENCES customers(id),
  plan_id      INTEGER NOT NULL REFERENCES plans(id),
  started_at   TEXT NOT NULL,
  cancelled_at TEXT
);

CREATE TABLE invoices (
  id              INTEGER PRIMARY KEY,
  subscription_id INTEGER NOT NULL REFERENCES subscriptions(id),
  amount          REAL NOT NULL,
  issued_at       TEXT NOT NULL,
  paid_at         TEXT
);

CREATE TABLE agents (
  id       INTEGER PRIMARY KEY,
  name     TEXT NOT NULL,
  team     TEXT NOT NULL,
  hired_at TEXT NOT NULL
);

CREATE TABLE tickets (
  id          INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  agent_id    INTEGER REFERENCES agents(id),
  subject     TEXT NOT NULL,
  priority    TEXT NOT NULL,
  opened_at   TEXT NOT NULL,
  resolved_at TEXT
);

CREATE TABLE ticket_messages (
  id        INTEGER PRIMARY KEY,
  ticket_id INTEGER NOT NULL REFERENCES tickets(id),
  author    TEXT NOT NULL,
  body      TEXT NOT NULL,
  sent_at   TEXT NOT NULL
);

CREATE TABLE events (
  id          INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  name        TEXT NOT NULL,
  occurred_at TEXT NOT NULL
);`;

/* -------------------------------------------------------------------------- */
/* Rendering                                                                   */
/* -------------------------------------------------------------------------- */

type Value = string | number | null;

function quote(value: Value): string {
  if (value === null) return 'NULL';
  if (typeof value === 'number') return String(value);
  return `'${value.replaceAll("'", "''")}'`;
}

/**
 * One `INSERT` per two hundred rows. Long enough that the file stays small,
 * short enough that a failure names a statement somebody can read.
 */
function insertStatements(table: string, columns: readonly string[], rows: Value[][]): string {
  const chunks: string[] = [];
  for (let start = 0; start < rows.length; start += 200) {
    const slice = rows.slice(start, start + 200);
    const values = slice.map((row) => `  (${row.map(quote).join(', ')})`).join(',\n');
    chunks.push(`INSERT INTO ${table} (${columns.join(', ')}) VALUES\n${values};`);
  }
  return chunks.join('\n');
}

/* -------------------------------------------------------------------------- */
/* Customers                                                                   */
/* -------------------------------------------------------------------------- */

interface Customer {
  id: number;
  company: string;
  country: string;
  signupDay: number;
  status: string;
}

/** Every company name in the database, distinct, in a fixed order. */
function companyNames(random: Random, count: number): string[] {
  const pool: string[] = [];
  for (const stem of COMPANY_STEMS) {
    if (stem === RESERVED_STEM) continue;
    for (const trade of COMPANY_TRADES) pool.push(`${stem} ${trade}`);
  }

  const names = shuffle(random, pool).slice(0, count - DUPLICATE_COMPANY.length);
  names.splice(DUPLICATE_IDS[0] - 1, 0, DUPLICATE_COMPANY[0]);
  names.splice(DUPLICATE_IDS[1] - 1, 0, DUPLICATE_COMPANY[1]);
  return names;
}

function buildCustomers(random: Random, count: number): Customer[] {
  const months = Math.round((LAST_DAY - FIRST_DAY) / 30.44);

  // Signups weighted towards recent months, because a company that is growing
  // has more young customers than old ones. It is also what keeps the invoice
  // count near the plan's figure without truncating anybody's billing history.
  const monthWeights: (readonly [number, number])[] = [];
  for (let month = 0; month < months; month += 1) monthWeights.push([month, 1 + month * 0.2]);

  const days: number[] = [];
  for (let index = 0; index < count; index += 1) {
    const month = weighted(random, monthWeights);
    days.push(
      Math.min(LAST_DAY - 3, toDay(addMonths(fromDay(FIRST_DAY), month)) + int(random, 0, 29)),
    );
  }
  // Ids climb with the signup date, which is what an auto-incrementing key does.
  days.sort((left, right) => left - right);

  const names = companyNames(random, count);
  const customers: Customer[] = days.map((signupDay, index) => ({
    id: index + 1,
    company: names[index]!,
    country: weighted(random, COUNTRIES),
    signupDay,
    // Replaced once the subscriptions are known.
    status: 'active',
  }));

  // The same company under two spellings is only a duplicate if the rest of the
  // row agrees, so both rows sit in the same country.
  for (const id of DUPLICATE_IDS) customers[id - 1]!.country = DUPLICATE_COUNTRY;

  // The dirty countries: trailing spaces on a fixed, findable set of rows. The
  // duplicated pair stays clean, so the two faults never mask each other.
  const candidates = customers
    .map((customer) => customer.id)
    .filter((id) => !isDuplicateCompany(id));
  for (const id of shuffle(random, candidates).slice(0, COUNTRIES_WITH_TRAILING_SPACE)) {
    const customer = customers[id - 1]!;
    customer.country = `${customer.country}${' '.repeat(int(random, 1, 2))}`;
  }

  return customers;
}

/* -------------------------------------------------------------------------- */
/* Subscriptions                                                               */
/* -------------------------------------------------------------------------- */

interface Subscription {
  id: number;
  customerId: number;
  planId: number;
  startedDay: number;
  cancelledDay: number | null;
}

function buildSubscriptions(
  random: Random,
  customers: readonly Customer[],
  withNone: number,
  withTwo: number,
): Subscription[] {
  // The duplicated company must appear in the revenue figures under both of its
  // spellings, so neither of its rows may be one of the customers with nothing.
  const eligible = customers.map((customer) => customer.id).filter((id) => !isDuplicateCompany(id));
  const order = shuffle(random, eligible);
  const none = new Set(order.slice(0, withNone));

  // A returning customer needs room for three things: a first run of at least
  // 31 days, a gap of at least 3, and a second subscription that starts before
  // the data ends. Someone who signed up in the last few weeks has room for
  // none of it, and picking them anyway is what produced subscriptions
  // cancelled before they began.
  const RETURN_ROOM = 31 + 3 + 2;
  const signupDay = new Map(customers.map((customer) => [customer.id, customer.signupDay]));
  const canReturn = order.filter(
    (id) => !none.has(id) && (signupDay.get(id) ?? LAST_DAY) + RETURN_ROOM <= LAST_DAY,
  );
  // The plan asks for a fixed number of customers with two subscriptions, and
  // Chapter 4's doubled-rows lesson is the reason. Coming up short would leave
  // the shortfall for a test to notice rather than the build.
  if (canReturn.length < withTwo) {
    throw new Error(
      `only ${String(canReturn.length)} customers have room to return, and ${String(withTwo)} were asked for`,
    );
  }
  const two = new Set(canReturn.slice(0, withTwo));

  const cancelDay = (startedDay: number): number | null => {
    // A subscription that has been running a while is likelier to survive.
    const tenure = LAST_DAY - startedDay;
    const churn = tenure > 300 ? 0.22 : tenure > 120 ? 0.3 : 0.36;
    if (!chance(random, churn)) return null;
    const earliest = startedDay + 31;
    if (earliest >= LAST_DAY) return null;
    return int(random, earliest, LAST_DAY);
  };

  const subscriptions: Subscription[] = [];
  let id = 1;

  for (const customer of customers) {
    if (none.has(customer.id)) continue;

    // Both spellings of the duplicated company have to reach a revenue query,
    // because splitting one company's money in two is the whole exercise in
    // Chapter 9 lesson 4. The free plan is never billed, so neither row may
    // land on it — and leaving that to the shuffle is not implementing it.
    const drawn = weighted(random, PLAN_WEIGHTS);
    const first: Subscription = {
      id: id++,
      customerId: customer.id,
      planId: isDuplicateCompany(customer.id) && drawn === FREE_PLAN_ID ? BILLED_PLAN_ID : drawn,
      startedDay: customer.signupDay + int(random, 0, 3),
      cancelledDay: null,
    };

    if (two.has(customer.id)) {
      // The second subscription is a return: the first one always ends, and the
      // customer comes back later, usually on a bigger plan.
      // The floor is the start date plus a month, never anything earlier: a
      // cancellation before its own subscription began is not dirt with a
      // lesson attached, it is a wrong answer waiting for a learner.
      const floor = first.startedDay + 31;
      first.cancelledDay = int(random, floor, Math.max(floor, LAST_DAY - 35));
      subscriptions.push(first);

      const restart = Math.min(LAST_DAY - 2, first.cancelledDay + int(random, 3, 90));
      const second: Subscription = {
        id: id++,
        customerId: customer.id,
        planId: Math.min(4, first.planId + (chance(random, 0.65) ? 1 : 0)),
        startedDay: restart,
        cancelledDay: cancelDay(restart),
      };
      subscriptions.push(second);
      continue;
    }

    first.cancelledDay = cancelDay(first.startedDay);
    subscriptions.push(first);
  }

  return renumber(subscriptions, (subscription) => fromDay(subscription.startedDay));
}

/**
 * A customer's status is what their subscriptions say it is.
 *
 * Deliberately not a fourth fact that could disagree with the other three. The
 * dirt in this fixture is named and listed; an inconsistent status column would
 * be dirt nobody wrote a lesson for.
 */
function applyStatus(customers: Customer[], subscriptions: readonly Subscription[]): void {
  const byCustomer = new Map<number, Subscription[]>();
  for (const subscription of subscriptions) {
    const list = byCustomer.get(subscription.customerId) ?? [];
    list.push(subscription);
    byCustomer.set(subscription.customerId, list);
  }

  for (const customer of customers) {
    const list = byCustomer.get(customer.id);
    if (!list) {
      // Signed up, never subscribed. Recent enough and they are still trying it.
      customer.status = LAST_DAY - customer.signupDay <= 45 ? 'trial' : 'churned';
      continue;
    }
    customer.status = list.some((item) => item.cancelledDay === null) ? 'active' : 'churned';
  }
}

/* -------------------------------------------------------------------------- */
/* Invoices                                                                    */
/* -------------------------------------------------------------------------- */

interface Invoice {
  id: number;
  subscriptionId: number;
  amount: number;
  issuedAt: string;
  paidAt: string | null;
}

function buildInvoices(random: Random, subscriptions: readonly Subscription[]): Invoice[] {
  const priceOf = new Map<number, number>(PLANS.map((plan) => [plan.id, plan.price]));
  const invoices: Invoice[] = [];
  let id = 1;

  for (const subscription of subscriptions) {
    const price = priceOf.get(subscription.planId) ?? 0;
    // Free plans are not billed, which is also what gives Chapter 6 a genuine
    // "subscriptions with no invoice" anti-join to find.
    if (price === 0) continue;

    const start = fromDay(subscription.startedDay);
    const end = subscription.cancelledDay ?? LAST_DAY;
    for (let month = 0; ; month += 1) {
      const issued = addMonths(start, month);
      if (toDay(issued) > end) break;
      invoices.push({
        id: id++,
        subscriptionId: subscription.id,
        amount: price,
        issuedAt: issued,
        paidAt: chance(random, 0.07) ? null : fromDay(toDay(issued) + int(random, 1, 21)),
      });
    }
  }

  return renumber(invoices, (invoice) => invoice.issuedAt);
}

/* -------------------------------------------------------------------------- */
/* Tickets                                                                     */
/* -------------------------------------------------------------------------- */

interface Ticket {
  id: number;
  customerId: number;
  agentId: number | null;
  subject: string;
  priority: string;
  openedSecond: number;
  resolvedSecond: number | null;
}

function buildTickets(random: Random, customers: readonly Customer[], count: number): Ticket[] {
  const hiredDay = AGENTS.map((agent) => toDay(agent.hired));

  // A few customers write in far more than the rest, which is what makes
  // "tickets per customer" a question worth grouping.
  const loud = new Set(
    shuffle(
      random,
      customers.map((customer) => customer.id),
    ).slice(0, 30),
  );
  const pool: number[] = [];
  for (const customer of customers) {
    pool.push(customer.id);
    if (loud.has(customer.id)) for (let extra = 0; extra < 6; extra += 1) pool.push(customer.id);
  }

  const tickets: Ticket[] = [];
  for (let index = 0; index < count; index += 1) {
    const customerId = pick(random, pool);
    const customer = customers[customerId - 1]!;
    const openedDay = int(random, customer.signupDay, LAST_DAY);
    const openedSecond = secondsOf(
      openedDay,
      int(random, 7, 20),
      int(random, 0, 59),
      int(random, 0, 59),
    );

    // Roughly one ticket in five is never picked up. That is what makes
    // LEFT JOIN teach something in Chapter 4 instead of being INNER JOIN with
    // extra words. Nobody is ever assigned a ticket opened before they joined.
    let agentId: number | null = null;
    if (!chance(random, 0.19)) {
      const available: number[] = [];
      for (let agent = 0; agent < AGENTS.length; agent += 1) {
        if (hiredDay[agent]! <= openedDay) available.push(agent + 1);
      }
      agentId = available.length > 0 ? pick(random, available) : null;
    }

    tickets.push({
      id: index + 1,
      customerId,
      agentId,
      subject: pick(random, TICKET_SUBJECTS),
      priority: weighted(random, PRIORITIES),
      openedSecond,
      resolvedSecond: chance(random, 0.16)
        ? null
        : openedSecond + int(random, 20 * 60, 14 * 24 * 3_600),
    });
  }

  return renumber(tickets, (ticket) => fromSecond(ticket.openedSecond));
}

/* -------------------------------------------------------------------------- */
/* Ticket messages                                                             */
/* -------------------------------------------------------------------------- */

interface Message {
  id: number;
  ticketId: number;
  author: string;
  body: string;
  sentAt: string;
}

const MESSAGES_PER_TICKET = [
  [2, 30],
  [3, 28],
  [4, 22],
  [5, 12],
  [6, 5],
  [7, 3],
] as const;

function buildMessages(random: Random, tickets: readonly Ticket[]): Message[] {
  const messages: Message[] = [];
  let id = 1;

  for (const ticket of tickets) {
    const count = weighted(random, MESSAGES_PER_TICKET);
    let second = ticket.openedSecond;
    for (let index = 0; index < count; index += 1) {
      // The customer always writes first, at the moment the ticket was opened.
      // An unassigned ticket has nobody to answer it, so every message on it is
      // the customer's.
      const fromAgent = index % 2 === 1 && ticket.agentId !== null;
      const body = fromAgent
        ? pick(random, AGENT_REPLIES)
        : index === 0
          ? pick(random, CUSTOMER_OPENINGS)
          : pick(random, CUSTOMER_REPLIES);
      messages.push({
        id: id++,
        ticketId: ticket.id,
        author: fromAgent ? 'agent' : 'customer',
        body,
        sentAt: fromSecond(second),
      });
      second += int(random, 12 * 60, 30 * 3_600);
    }
  }

  return renumber(messages, (message) => message.sentAt);
}

/* -------------------------------------------------------------------------- */
/* Events                                                                      */
/* -------------------------------------------------------------------------- */

interface Event {
  id: number;
  customerId: number;
  name: string;
  occurredAt: string;
}

function buildEvents(
  random: Random,
  customers: readonly Customer[],
  subscriptions: readonly Subscription[],
  count: number,
): Event[] {
  const lastDayFor = new Map<number, number>();
  for (const subscription of subscriptions) {
    const until = subscription.cancelledDay ?? LAST_DAY;
    const known = lastDayFor.get(subscription.customerId) ?? 0;
    lastDayFor.set(subscription.customerId, Math.max(known, until));
  }

  // Paying customers use the product more, so they show up more in the log.
  const pool: number[] = [];
  for (const customer of customers) {
    const weight = customer.status === 'active' ? 5 : customer.status === 'churned' ? 2 : 1;
    for (let copy = 0; copy < weight; copy += 1) pool.push(customer.id);
  }

  const events: Event[] = [];
  for (let index = 0; index < count; index += 1) {
    const customerId = pick(random, pool);
    const customer = customers[customerId - 1]!;
    const until = Math.max(customer.signupDay, lastDayFor.get(customerId) ?? LAST_DAY);
    const day = int(random, customer.signupDay, Math.min(LAST_DAY, until));
    events.push({
      id: index + 1,
      customerId,
      name: weighted(random, EVENT_NAMES),
      occurredAt: fromSecond(
        secondsOf(day, int(random, 0, 23), int(random, 0, 59), int(random, 0, 59)),
      ),
    });
  }

  return renumber(events, (event) => event.occurredAt);
}

/* -------------------------------------------------------------------------- */
/* Assembly                                                                    */
/* -------------------------------------------------------------------------- */

/** Row counts and shares, straight from `docs/curriculum/sql-from-zero.md`. */
const TARGET = {
  customers: 400,
  customersWithNoSubscription: 38,
  customersWithTwoSubscriptions: 88,
  tickets: 900,
  events: 5_000,
} as const;

export function generateFixtureSql(): string {
  const random = createRandom(SEED);

  const customers = buildCustomers(random, TARGET.customers);
  const subscriptions = buildSubscriptions(
    random,
    customers,
    TARGET.customersWithNoSubscription,
    TARGET.customersWithTwoSubscriptions,
  );
  applyStatus(customers, subscriptions);

  const invoices = buildInvoices(random, subscriptions);
  const tickets = buildTickets(random, customers, TARGET.tickets);
  const messages = buildMessages(random, tickets);
  const events = buildEvents(random, customers, subscriptions, TARGET.events);

  // The impossible dates go on last, so nothing derived is ever computed from
  // them. Their positions are fixed and away from the ends of each table, so a
  // learner meets them by looking rather than by scrolling to the top.
  //
  // Moving the issue date drags its payment out of order, and an invoice paid
  // before it was raised is a second fault that no lesson names. The payment
  // moves with it, onto the date SQLite rolls the impossible one forward to.
  const badIssue = [Math.floor(invoices.length * 0.31), Math.floor(invoices.length * 0.74)];
  for (let index = 0; index < IMPOSSIBLE_ISSUE_DATES.length; index += 1) {
    const invoice = invoices[badIssue[index]!]!;
    const issued = IMPOSSIBLE_ISSUE_DATES[index]!;
    invoice.issuedAt = issued;
    if (invoice.paidAt !== null) {
      invoice.paidAt = fromDay(toDay(rollForward(issued)) + int(random, 1, 21));
    }
  }
  for (let index = 0; index < TICKETS_RESOLVED_BEFORE_OPENED; index += 1) {
    const ticket = tickets[Math.floor(tickets.length * (0.17 + index * 0.29))]!;
    ticket.resolvedSecond = ticket.openedSecond - (index + 1) * 3_600;
  }

  const sections = [
    SCHEMA,
    insertStatements(
      'plans',
      ['id', 'name', 'monthly_price'],
      PLANS.map((plan) => [plan.id, plan.name, plan.price]),
    ),
    insertStatements(
      'customers',
      ['id', 'company', 'country', 'signup_date', 'status'],
      customers.map((customer) => [
        customer.id,
        customer.company,
        customer.country,
        fromDay(customer.signupDay),
        customer.status,
      ]),
    ),
    insertStatements(
      'subscriptions',
      ['id', 'customer_id', 'plan_id', 'started_at', 'cancelled_at'],
      subscriptions.map((subscription) => [
        subscription.id,
        subscription.customerId,
        subscription.planId,
        fromDay(subscription.startedDay),
        subscription.cancelledDay === null ? null : fromDay(subscription.cancelledDay),
      ]),
    ),
    insertStatements(
      'invoices',
      ['id', 'subscription_id', 'amount', 'issued_at', 'paid_at'],
      invoices.map((invoice) => [
        invoice.id,
        invoice.subscriptionId,
        invoice.amount,
        invoice.issuedAt,
        invoice.paidAt,
      ]),
    ),
    insertStatements(
      'agents',
      ['id', 'name', 'team', 'hired_at'],
      AGENTS.map((agent, index) => [index + 1, agent.name, agent.team, agent.hired]),
    ),
    insertStatements(
      'tickets',
      ['id', 'customer_id', 'agent_id', 'subject', 'priority', 'opened_at', 'resolved_at'],
      tickets.map((ticket) => [
        ticket.id,
        ticket.customerId,
        ticket.agentId,
        ticket.subject,
        ticket.priority,
        fromSecond(ticket.openedSecond),
        ticket.resolvedSecond === null ? null : fromSecond(ticket.resolvedSecond),
      ]),
    ),
    insertStatements(
      'ticket_messages',
      ['id', 'ticket_id', 'author', 'body', 'sent_at'],
      messages.map((message) => [
        message.id,
        message.ticketId,
        message.author,
        message.body,
        message.sentAt,
      ]),
    ),
    insertStatements(
      'events',
      ['id', 'customer_id', 'name', 'occurred_at'],
      events.map((event) => [event.id, event.customerId, event.name, event.occurredAt]),
    ),
  ];

  return `${sections.join('\n\n')}\n`;
}

/* -------------------------------------------------------------------------- */
/* Writing the module                                                          */
/* -------------------------------------------------------------------------- */

const HEADER = `/**
 * The course database, as SQL text.
 *
 * GENERATED FILE — do not edit. Run \`pnpm --filter @linuxguide/vsql fixture\`
 * to rebuild it from \`scripts/generate-fixture.ts\`, which is where the shape
 * of this data, and the reasons for it, are written down.
 *
 * It is checked in rather than generated at run time so that every learner and
 * every CI run reads the same rows, and a result table printed in a lesson can
 * be replayed against it.
 */
`;

/** Escapes the SQL so it survives being a template literal. */
function asTemplateLiteral(sql: string): string {
  return sql.replaceAll('\\', '\\\\').replaceAll('`', '\\`').replaceAll('${', '\\${');
}

export function renderModule(sql: string): string {
  return `${HEADER}\nexport const FIXTURE_SQL = \`${asTemplateLiteral(sql)}\`;\n`;
}

function main(): void {
  const here = dirname(fileURLToPath(import.meta.url));
  const target = join(here, '..', 'src', 'fixtures', 'data.ts');
  writeFileSync(target, renderModule(generateFixtureSql()), 'utf8');
  process.stdout.write(`wrote ${target}\n`);
}

// Runs only when invoked directly, so the tests can import the generator and
// compare its output against the file that is checked in.
if (process.argv[1] !== undefined && fileURLToPath(import.meta.url) === process.argv[1]) {
  main();
}
