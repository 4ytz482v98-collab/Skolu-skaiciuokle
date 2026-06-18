// All data lives in the browser's localStorage — nothing is sent to any
// server. This matters for this app specifically: the records here may be
// used as evidence, and "this never touched a third-party server" is a
// meaningful property to be able to state plainly.

const STORAGE_KEY = 'isipareigojimai:v1';

function readAll() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { trackers: [], myDebts: [] };
    const parsed = JSON.parse(raw);
    if (!parsed.trackers) parsed.trackers = [];
    if (!parsed.myDebts) parsed.myDebts = [];
    return parsed;
  } catch {
    return { trackers: [], myDebts: [] };
  }
}

function writeAll(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function getTrackers() {
  return readAll().trackers;
}

export function getTracker(id) {
  return readAll().trackers.find((t) => t.id === id) || null;
}

export function createTracker({ name, expectedAmount, dueDay, payerName, note }) {
  const data = readAll();
  const tracker = {
    id: uid(),
    name,
    expectedAmount: Number(expectedAmount) || 0,
    dueDay: dueDay ? Number(dueDay) : null,
    payerName: payerName || '',
    note: note || '',
    createdAt: new Date().toISOString(),
    entries: [],
  };
  data.trackers.push(tracker);
  writeAll(data);
  return tracker;
}

export function updateTracker(id, patch) {
  const data = readAll();
  const tracker = data.trackers.find((t) => t.id === id);
  if (!tracker) return null;
  Object.assign(tracker, patch);
  writeAll(data);
  return tracker;
}

export function deleteTracker(id) {
  const data = readAll();
  data.trackers = data.trackers.filter((t) => t.id !== id);
  writeAll(data);
}

// An entry represents one month's expected vs received payment.
export function addEntry(trackerId, entry) {
  const data = readAll();
  const tracker = data.trackers.find((t) => t.id === trackerId);
  if (!tracker) return null;
  const newEntry = {
    id: uid(),
    month: entry.month, // 'YYYY-MM'
    expectedAmount: Number(entry.expectedAmount) || 0,
    receivedAmount: Number(entry.receivedAmount) || 0,
    date: entry.date || new Date().toISOString().slice(0, 10),
    note: entry.note || '',
    photos: entry.photos || [], // array of data URLs
  };
  tracker.entries.push(newEntry);
  tracker.entries.sort((a, b) => a.month.localeCompare(b.month));
  writeAll(data);
  return newEntry;
}

export function updateEntry(trackerId, entryId, patch) {
  const data = readAll();
  const tracker = data.trackers.find((t) => t.id === trackerId);
  if (!tracker) return null;
  const entry = tracker.entries.find((e) => e.id === entryId);
  if (!entry) return null;
  Object.assign(entry, patch);
  tracker.entries.sort((a, b) => a.month.localeCompare(b.month));
  writeAll(data);
  return entry;
}

export function deleteEntry(trackerId, entryId) {
  const data = readAll();
  const tracker = data.trackers.find((t) => t.id === trackerId);
  if (!tracker) return;
  tracker.entries = tracker.entries.filter((e) => e.id !== entryId);
  writeAll(data);
}

export function exportAllAsJSON() {
  return JSON.stringify(readAll(), null, 2);
}

export function importFromJSON(jsonString) {
  const parsed = JSON.parse(jsonString);
  if (!parsed.trackers) throw new Error('Invalid backup file');
  if (!parsed.myDebts) parsed.myDebts = [];
  writeAll(parsed);
}

// Derived helpers

export function trackerTotals(tracker) {
  const totalExpected = tracker.entries.reduce((sum, e) => sum + e.expectedAmount, 0);
  const totalReceived = tracker.entries.reduce((sum, e) => sum + e.receivedAmount, 0);
  const shortfall = totalExpected - totalReceived;
  return { totalExpected, totalReceived, shortfall };
}

export function monthLabel(monthStr) {
  const [year, month] = monthStr.split('-').map(Number);
  const names = ['Sausis', 'Vasaris', 'Kovas', 'Balandis', 'Gegužė', 'Birželis', 'Liepa', 'Rugpjūtis', 'Rugsėjis', 'Spalis', 'Lapkritis', 'Gruodis'];
  return `${names[month - 1]} ${year}`;
}

export function currentMonthStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

// ---- My Debts (money the user owes to someone else) ----
//
// Unlike the trackers above (fixed amount expected each month), a debt
// like "money owed to dad for the car" is a single total that gets paid
// down irregularly — sometimes nothing for two months, then 700€ at once.
// So instead of monthly expected/received entries, we just keep a list of
// payments (whenever they happened, for whatever amount) against one
// total, and derive the remaining balance and pace from that history.

export function getMyDebts() {
  return readAll().myDebts;
}

export function getMyDebt(id) {
  return readAll().myDebts.find((d) => d.id === id) || null;
}

export function createMyDebt({ name, totalAmount, targetDate, note, creditorName }) {
  const data = readAll();
  const debt = {
    id: uid(),
    name,
    totalAmount: Number(totalAmount) || 0,
    targetDate: targetDate || null, // 'YYYY-MM-DD' or null
    creditorName: creditorName || '',
    note: note || '',
    createdAt: new Date().toISOString(),
    payments: [],
  };
  data.myDebts.push(debt);
  writeAll(data);
  return debt;
}

export function updateMyDebt(id, patch) {
  const data = readAll();
  const debt = data.myDebts.find((d) => d.id === id);
  if (!debt) return null;
  Object.assign(debt, patch);
  writeAll(data);
  return debt;
}

export function deleteMyDebt(id) {
  const data = readAll();
  data.myDebts = data.myDebts.filter((d) => d.id !== id);
  writeAll(data);
}

export function addDebtPayment(debtId, payment) {
  const data = readAll();
  const debt = data.myDebts.find((d) => d.id === debtId);
  if (!debt) return null;
  const newPayment = {
    id: uid(),
    date: payment.date || new Date().toISOString().slice(0, 10),
    amount: Number(payment.amount) || 0,
    note: payment.note || '',
  };
  debt.payments.push(newPayment);
  debt.payments.sort((a, b) => a.date.localeCompare(b.date));
  writeAll(data);
  return newPayment;
}

export function updateDebtPayment(debtId, paymentId, patch) {
  const data = readAll();
  const debt = data.myDebts.find((d) => d.id === debtId);
  if (!debt) return null;
  const payment = debt.payments.find((p) => p.id === paymentId);
  if (!payment) return null;
  Object.assign(payment, patch);
  debt.payments.sort((a, b) => a.date.localeCompare(b.date));
  writeAll(data);
  return payment;
}

export function deleteDebtPayment(debtId, paymentId) {
  const data = readAll();
  const debt = data.myDebts.find((d) => d.id === debtId);
  if (!debt) return;
  debt.payments = debt.payments.filter((p) => p.id !== paymentId);
  writeAll(data);
}

export function debtProgress(debt) {
  const paid = debt.payments.reduce((sum, p) => sum + p.amount, 0);
  const remaining = Math.max(0, debt.totalAmount - paid);
  const pct = debt.totalAmount > 0 ? Math.min(100, Math.round((paid / debt.totalAmount) * 100)) : 0;
  return { paid, remaining, pct };
}

// Estimates a payoff date from the average pace of payments so far:
// (time since first payment) / (amount paid so far) * (amount remaining).
// Needs at least two payments on different dates to mean anything; with
// fewer, there's no pace to measure yet.
export function debtPaceEstimate(debt) {
  const payments = debt.payments;
  if (payments.length < 2) return null;
  const { paid, remaining } = debtProgress(debt);
  if (remaining <= 0 || paid <= 0) return null;

  const firstDate = new Date(payments[0].date);
  const lastDate = new Date(payments[payments.length - 1].date);
  const daysElapsed = Math.max(1, (lastDate - firstDate) / (1000 * 60 * 60 * 24));

  const amountPerDay = paid / daysElapsed;
  if (amountPerDay <= 0) return null;

  const daysRemaining = remaining / amountPerDay;
  const estimatedDate = new Date(lastDate.getTime() + daysRemaining * 24 * 60 * 60 * 1000);
  return estimatedDate.toISOString().slice(0, 10);
}

export function formatDateLT(dateStr) {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  return `${day.toString().padStart(2, '0')}.${month.toString().padStart(2, '0')}.${year}`;
}
