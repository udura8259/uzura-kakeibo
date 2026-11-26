// State: transactions, budgets and goals, persisted in localStorage.
// Falls back to the seed data in data.js on first load. Everything stays
// in the browser: the site works fully offline and sends nothing anywhere.
import { SEED_TRANSACTIONS, DEFAULT_BUDGETS, DEFAULT_GOALS } from './data.js';

const STORAGE_KEY = 'uzura-kakeibo-v1';

function loadStored() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function seedState() {
  return {
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    budgets: { ...DEFAULT_BUDGETS },
    goals: DEFAULT_GOALS.map((g) => ({ ...g })),
  };
}

export const state = loadStored() ?? seedState();

export function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or unavailable (e.g. private mode): the in-memory
    // state still works for the session.
  }
}

export function resetToSample() {
  const fresh = seedState();
  state.transactions = fresh.transactions;
  state.budgets = fresh.budgets;
  state.goals = fresh.goals;
  save();
}

export function clearAll() {
  state.transactions = [];
  state.budgets = { ...DEFAULT_BUDGETS };
  state.goals = [];
  save();
}

let nextId = 1000;
export function newId(prefix) {
  nextId += 1;
  return `${prefix}-${Date.now().toString(36)}-${nextId}`;
}

// ---------- formatting ----------
export const yen = (n) => `¥${Math.round(n).toLocaleString('ja-JP')}`;

export function monthLabel(ym) {
  const [y, m] = ym.split('-').map(Number);
  return `${y}年${m}月`;
}

export function shortDate(iso) {
  const [, m, d] = iso.split('-').map(Number);
  return `${m}/${d}`;
}

export function monthOf(iso) {
  return iso.slice(0, 7);
}

export function shiftMonth(ym, delta) {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function todayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// ---------- queries ----------
export function transactionsIn(ym) {
  return state.transactions
    .filter((t) => monthOf(t.date) === ym)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function sumByType(ym, type) {
  return transactionsIn(ym)
    .filter((t) => t.type === type)
    .reduce((s, t) => s + t.amount, 0);
}

export function monthSummary(ym) {
  const income = sumByType(ym, 'income');
  const expense = sumByType(ym, 'expense');
  return { income, expense, balance: income - expense };
}

export function expenseByCategory(ym) {
  const out = new Map();
  for (const t of transactionsIn(ym)) {
    if (t.type !== 'expense') continue;
    out.set(t.category, (out.get(t.category) ?? 0) + t.amount);
  }
  return [...out.entries()]
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
}

export function lastMonths(ym, count) {
  const months = [];
  for (let i = count - 1; i >= 0; i -= 1) months.push(shiftMonth(ym, -i));
  return months;
}

export function totalBudget() {
  return Object.values(state.budgets).reduce((s, v) => s + v, 0);
}

export function addTransaction(tx) {
  state.transactions.push({ id: newId('t'), ...tx });
  save();
}

export function updateTransaction(id, patch) {
  const tx = state.transactions.find((t) => t.id === id);
  if (!tx) return false;
  Object.assign(tx, patch);
  save();
  return true;
}

export function deleteTransaction(id) {
  const i = state.transactions.findIndex((t) => t.id === id);
  if (i === -1) return false;
  state.transactions.splice(i, 1);
  save();
  return true;
}

export function setBudget(category, amount) {
  state.budgets[category] = Math.max(0, Math.round(amount) || 0);
  save();
}

export function addGoal(name, target) {
  state.goals.push({ id: newId('goal'), name, target, saved: 0, note: '' });
  save();
}

export function contributeToGoal(id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  if (!goal) return false;
  goal.saved = Math.max(0, goal.saved + amount);
  save();
  return true;
}

export function deleteGoal(id) {
  const i = state.goals.findIndex((g) => g.id === id);
  if (i === -1) return false;
  state.goals.splice(i, 1);
  save();
  return true;
}

export function toCsv(ym) {
  const rows = [['日付', '種別', 'カテゴリ', '金額', 'メモ']];
  for (const t of transactionsIn(ym).slice().reverse()) {
    rows.push([t.date, t.type === 'income' ? '収入' : '支出', t.category, String(t.amount), t.memo ?? '']);
  }
  return rows.map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(',')).join('\n');
}
