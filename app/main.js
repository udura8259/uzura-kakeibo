// Entry: hash router + month picker + footer actions.
// Routes: #/ (dashboard), #/transactions, #/budget, #/goals, #/report.
import { state, monthLabel, shiftMonth, resetToSample, clearAll, save } from './store.js';
import {
  renderDashboard, renderTransactions, renderBudget, renderGoals, renderReport,
} from './views.js';

let currentMonth = '2026-11';

const monthLabelEl = document.getElementById('current-month-label');
const navLinks = [...document.querySelectorAll('[data-nav]')];

function setMonth(ym) {
  currentMonth = ym;
  monthLabelEl.textContent = monthLabel(ym);
  route();
}

function setActiveNav(name) {
  navLinks.forEach((a) => {
    if (a.dataset.nav === name) a.classList.add('active');
    else a.classList.remove('active');
  });
}

function route() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [path, query = ''] = raw.split('?');
  const page = path || '';
  window.scrollTo(0, 0);
  if (page === 'transactions') {
    setActiveNav('transactions');
    renderTransactions(currentMonth, query);
  } else if (page === 'budget') {
    setActiveNav('budget');
    renderBudget(currentMonth);
  } else if (page === 'goals') {
    setActiveNav('goals');
    renderGoals();
  } else if (page === 'report') {
    setActiveNav('report');
    renderReport(currentMonth);
  } else {
    setActiveNav('dashboard');
    renderDashboard(currentMonth);
  }
}

document.getElementById('prev-month').addEventListener('click', () => {
  setMonth(shiftMonth(currentMonth, -1));
});
document.getElementById('next-month').addEventListener('click', () => {
  setMonth(shiftMonth(currentMonth, 1));
});

document.getElementById('reset-sample').addEventListener('click', () => {
  if (window.confirm('サンプルデータに戻しますか？追加・変更した記録は消えます。')) {
    resetToSample();
    route();
  }
});

document.getElementById('clear-all').addEventListener('click', () => {
  if (window.confirm('すべての記録を消しますか？この操作は取り消せません。')) {
    clearAll();
    route();
  }
});

// Keep the stored state saved when the page is left, and re-render on
// hash changes (back/forward, in-page links).
window.addEventListener('hashchange', route);
window.addEventListener('beforeunload', save);

// Expose the state for debugging from the console; the site itself never
// reads anything from outside its own files.
window.uzuraKakeibo = { state };

monthLabelEl.textContent = monthLabel(currentMonth);
route();
