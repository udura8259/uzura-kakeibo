// Views: dashboard, transactions, budget, goals and report.
// Each view renders into #app from the store; every control wires to a
// real store action, so nothing on screen is a placeholder.
import {
  state, yen, monthLabel, shortDate, monthOf, transactionsIn, monthSummary,
  expenseByCategory, lastMonths, totalBudget, addTransaction, updateTransaction,
  deleteTransaction, setBudget, addGoal, contributeToGoal, deleteGoal, toCsv,
  todayIso,
} from './store.js';
import { CATEGORIES, categoryById } from './data.js';
import { drawDonut, drawMonthlyBars } from './charts.js';

const app = () => document.getElementById('app');

function esc(s) {
  return String(s ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function categoryOptions(type, selected) {
  return CATEGORIES[type].map((c) =>
    `<option value="${c.id}"${c.id === selected ? ' selected' : ''}>${esc(c.name)}</option>`).join('');
}

function budgetBar(catId, spent, budget, opts = {}) {
  const ratio = budget > 0 ? spent / budget : 0;
  const cls = ratio > 1 ? 'over' : ratio >= 0.8 ? 'warn' : '';
  const pct = Math.round(ratio * 100);
  const remaining = budget - spent;
  const headRight = opts.headRight ?? `<span class="spent${ratio > 1 ? ' over' : ''}">${yen(spent)} / ${yen(budget)}</span>`;
  const footLeft = opts.showSpentInFoot ? `${pct}% 使用 · ${yen(spent)} / ${yen(budget)}` : `${pct}% 使用`;
  return `<div class="budget-row">
    <div class="row-head"><b><span class="cat-dot" style="background:${categoryById('expense', catId).color}"></span>${esc(categoryById('expense', catId).name)}</b>
    ${headRight}</div>
    <div class="bar-track"><div class="bar-fill ${cls}" style="width:${Math.min(100, pct)}%"></div></div>
    <div class="row-foot"><span>${footLeft}</span><span>${remaining >= 0 ? `あと ${yen(remaining)}` : `${yen(-remaining)} オーバー`}</span></div>
  </div>`;
}

// ---------- dashboard ----------
export function renderDashboard(ym) {
  const { income, expense, balance } = monthSummary(ym);
  const byCat = expenseByCategory(ym);
  const totalBudgeted = totalBudget();
  const over = byCat.filter((row) => (state.budgets[row.category] ?? 0) > 0 && row.amount > state.budgets[row.category]).length;
  const months = lastMonths(ym, 6);
  const incomes = months.map((m) => monthSummary(m).income);
  const expenses = months.map((m) => monthSummary(m).expense);
  const recent = transactionsIn(ym).slice(0, 6);
  const savingsRate = income > 0 ? Math.max(0, Math.round((balance / income) * 100)) : 0;

  app().innerHTML = `
    <p class="kicker">ダッシュボード</p>
    <h1 class="view-title">${monthLabel(ym)}の家計</h1>
    <p class="view-sub">収入と支出、予算の進み具合をひと目で確認できます。</p>

    <div class="summary-cards">
      <div class="summary-card income">
        <div class="label">収入</div>
        <div class="amount">${yen(income)}</div>
        <div class="note">給与・副業など ${transactionsIn(ym).filter((t) => t.type === 'income').length}件</div>
      </div>
      <div class="summary-card expense">
        <div class="label">支出</div>
        <div class="amount">${yen(expense)}</div>
        <div class="note">予算 ${yen(totalBudgeted)} に対して ${Math.round((expense / totalBudgeted) * 100)}%</div>
      </div>
      <div class="summary-card balance${balance < 0 ? ' negative' : ''}">
        <div class="label">収支（貯金できた額）</div>
        <div class="amount">${balance >= 0 ? '+' : '−'}${yen(Math.abs(balance))}</div>
        <div class="note">貯蓄率 ${savingsRate}% ${over > 0 ? `<span class="pill bad">予算オーバー ${over}カテゴリ</span>` : '<span class="pill good">予算内です</span>'}</div>
      </div>
    </div>

    <div class="grid-2">
      <section class="card">
        <h2>カテゴリ別支出 <span class="hint">クリックで明細へ</span></h2>
        ${byCat.length ? `<div class="chart-wrap">
          <canvas id="donut" width="190" height="190" role="img" aria-label="カテゴリ別支出の円グラフ"></canvas>
          <ul class="legend">${byCat.slice(0, 6).map((row) => {
            const cat = categoryById('expense', row.category);
            return `<li><a href="#/transactions?cat=${row.category}" style="color:inherit;text-decoration:none;display:flex;gap:8px;align-items:center;width:100%"><span class="dot" style="background:${cat.color}"></span>${esc(cat.name)}<span class="amt">${yen(row.amount)}</span><span class="pct">${Math.round((row.amount / expense) * 100)}%</span></a></li>`;
          }).join('')}</ul>
        </div>` : '<p class="chart-empty">この月の支出はまだありません。</p>'}
      </section>

      <section class="card">
        <h2>6か月の収支推移</h2>
        <canvas id="bars" class="bar-chart" role="img" aria-label="6か月の収入と支出の棒グラフ"></canvas>
      </section>
    </div>

    <div class="grid-2" style="margin-top:16px">
      <section class="card">
        <h2>予算の進み具合 <span class="hint"><a href="#/budget">予算を編集 →</a></span></h2>
        ${byCat.slice(0, 5).map((row) => budgetBar(row.category, row.amount, state.budgets[row.category] ?? 0)).join('') || '<p class="empty-note">支出がまだありません。</p>'}
      </section>

      <section class="card">
        <h2>最近の明細 <span class="hint"><a href="#/transactions">すべて見る →</a></span></h2>
        ${recent.length ? `<ul class="tx-list">${recent.map((t) => txRow(t)).join('')}</ul>` : '<p class="empty-note">この月の明細はまだありません。</p>'}
        <p style="margin:14px 0 0"><a class="button secondary small" href="#/transactions">＋ 明細を追加する</a></p>
      </section>
    </div>`;

  drawDonut(document.getElementById('donut'), byCat, expense);
  drawMonthlyBars(document.getElementById('bars'), months, incomes, expenses);
}

function txRow(t) {
  const cat = categoryById(t.type, t.category);
  const sign = t.type === 'income' ? '+' : '−';
  return `<li>
    <span class="tx-date">${shortDate(t.date)}</span>
    <span class="tx-main"><span class="memo">${esc(t.memo || cat.name)}</span><br>
    <span class="cat"><span class="cat-dot" style="background:${cat.color}"></span>${esc(cat.name)}</span></span>
    <span class="tx-amount ${t.type === 'income' ? 'amount-in' : 'amount-out'}">${sign}${yen(t.amount)}</span>
  </li>`;
}

// ---------- transactions ----------
export function renderTransactions(ym, query) {
  const params = new URLSearchParams(query);
  const filterCat = params.get('cat') ?? '';
  const filterType = params.get('type') ?? 'all';
  const search = (params.get('q') ?? '').trim();
  const editingId = params.get('edit') ?? '';

  let list = transactionsIn(ym);
  if (filterCat) list = list.filter((t) => t.category === filterCat);
  if (filterType !== 'all') list = list.filter((t) => t.type === filterType);
  if (search) list = list.filter((t) => (t.memo ?? '').includes(search) || categoryById(t.type, t.category).name.includes(search));
  const shownIncome = list.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const shownExpense = list.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  const editing = editingId ? state.transactions.find((t) => t.id === editingId) : null;

  app().innerHTML = `
    <p class="kicker">明細</p>
    <h1 class="view-title">${monthLabel(ym)}の明細</h1>
    <p class="view-sub">${list.length}件 · 収入 ${yen(shownIncome)} · 支出 ${yen(shownExpense)}</p>

    <div class="card" style="margin-bottom:16px">
      <h2>${editing ? '明細を編集' : '明細を追加'}</h2>
      <form id="tx-form">
        <input type="hidden" name="id" value="${editing ? esc(editing.id) : ''}">
        <div class="form-grid">
          <label class="field">種別
            <span class="type-toggle" style="margin-top:4px">
              <button type="button" class="is-expense" data-type="expense" aria-pressed="${editing ? String(editing.type === 'expense') : 'true'}">支出</button>
              <button type="button" class="is-income" data-type="income" aria-pressed="${editing ? String(editing.type === 'income') : 'false'}">収入</button>
            </span>
          </label>
          <label class="field">日付
            <input type="date" name="date" required value="${editing ? esc(editing.date) : todayIso()}" max="2026-12-31">
          </label>
          <label class="field">カテゴリ
            <select name="category" id="tx-category"></select>
          </label>
          <label class="field">金額（円）
            <input type="number" name="amount" required min="1" step="1" inputmode="numeric" placeholder="例：3500" value="${editing ? editing.amount : ''}">
          </label>
          <label class="field full">メモ
            <input type="text" name="memo" maxlength="80" placeholder="例：スーパー（週末まとめ買い）" value="${editing ? esc(editing.memo ?? '') : ''}">
          </label>
        </div>
        <p style="margin:14px 0 0;display:flex;gap:10px;align-items:center">
          <button class="button" type="submit">${editing ? '保存する' : '追加する'}</button>
          ${editing ? '<a class="button secondary" href="#/transactions">キャンセル</a>' : ''}
        </p>
      </form>
    </div>

    <div class="card">
      <div class="toolbar">
        <select id="filter-type" aria-label="種別で絞り込み">
          <option value="all"${filterType === 'all' ? ' selected' : ''}>すべて</option>
          <option value="expense"${filterType === 'expense' ? ' selected' : ''}>支出のみ</option>
          <option value="income"${filterType === 'income' ? ' selected' : ''}>収入のみ</option>
        </select>
        <select id="filter-cat" aria-label="カテゴリで絞り込み">
          <option value="">すべてのカテゴリ</option>
          ${[...CATEGORIES.expense, ...CATEGORIES.income].map((c) => `<option value="${c.id}"${filterCat === c.id ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}
        </select>
        <input type="search" id="filter-q" placeholder="メモ・カテゴリで検索" value="${esc(search)}" aria-label="検索">
        <span class="spacer"></span>
        <button class="button secondary small" id="export-csv" type="button">CSVをダウンロード</button>
      </div>
      ${list.length ? `<table>
        <thead><tr><th>日付</th><th>内容</th><th>カテゴリ</th><th class="num">金額</th><th></th></tr></thead>
        <tbody>${list.map((t) => {
          const cat = categoryById(t.type, t.category);
          return `<tr>
            <td>${shortDate(t.date)}</td>
            <td>${esc(t.memo || cat.name)}</td>
            <td><span class="cat-dot" style="background:${cat.color}"></span>${esc(cat.name)}</td>
            <td class="num ${t.type === 'income' ? 'amount-in' : 'amount-out'}">${t.type === 'income' ? '+' : '−'}${yen(t.amount)}</td>
            <td style="white-space:nowrap">
              <button class="icon-button edit" data-edit="${t.id}" type="button">編集</button>
              <button class="icon-button" data-delete="${t.id}" type="button">削除</button>
            </td>
          </tr>`;
        }).join('')}</tbody>
      </table>` : '<p class="empty-note">条件に合う明細がありません。上のフォームから追加できます。</p>'}
    </div>`;

  const form = document.getElementById('tx-form');
  const typeButtons = [...form.querySelectorAll('[data-type]')];
  const catSelect = document.getElementById('tx-category');
  let currentType = editing ? editing.type : 'expense';
  const fillCategories = () => {
    catSelect.innerHTML = categoryOptions(currentType, editing?.category ?? CATEGORIES[currentType][0].id);
  };
  fillCategories();
  typeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentType = btn.dataset.type;
      typeButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      fillCategories();
    });
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const amount = Math.round(Number(data.get('amount')));
    if (!amount || amount <= 0) return;
    const patch = {
      date: String(data.get('date')),
      type: currentType,
      category: String(data.get('category')),
      amount,
      memo: String(data.get('memo') ?? '').trim(),
    };
    const id = String(data.get('id') ?? '');
    if (id) updateTransaction(id, patch);
    else addTransaction(patch);
    location.hash = '#/transactions';
  });

  const refilter = () => {
    const type = document.getElementById('filter-type').value;
    const cat = document.getElementById('filter-cat').value;
    const q = document.getElementById('filter-q').value.trim();
    const next = new URLSearchParams();
    if (cat) next.set('cat', cat);
    if (type !== 'all') next.set('type', type);
    if (q) next.set('q', q);
    location.hash = `#/transactions${next.toString() ? `?${next}` : ''}`;
  };
  document.getElementById('filter-type').addEventListener('change', refilter);
  document.getElementById('filter-cat').addEventListener('change', refilter);
  document.getElementById('filter-q').addEventListener('change', refilter);

  document.getElementById('export-csv').addEventListener('click', () => {
    const blob = new Blob([`\uFEFF${toCsv(ym)}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kakeibo-${ym}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  });

  app().querySelectorAll('[data-delete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (window.confirm('この明細を削除しますか？')) {
        deleteTransaction(btn.dataset.delete);
        location.hash = '#/transactions';
      }
    });
  });
  app().querySelectorAll('[data-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      location.hash = `#/transactions?edit=${btn.dataset.edit}`;
    });
  });
}

// ---------- budget ----------
export function renderBudget(ym) {
  const byCat = expenseByCategory(ym);
  const spent = new Map(byCat.map((r) => [r.category, r.amount]));
  const totalSpent = [...spent.values()].reduce((s, v) => s + v, 0);
  const total = totalBudget();
  const overCats = CATEGORIES.expense.filter((c) => (spent.get(c.id) ?? 0) > (state.budgets[c.id] ?? 0));

  app().innerHTML = `
    <p class="kicker">予算</p>
    <h1 class="view-title">${monthLabel(ym)}の予算</h1>
    <p class="view-sub">カテゴリごとに月の予算を決め、使いすぎを防ぎます。予算はその場で保存されます。</p>

    ${overCats.length ? `<div class="callout" style="margin-bottom:16px">⚠️ <b>${overCats.map((c) => esc(c.name)).join('・')}</b> が今月の予算を超えています。残りの日は控えめに。</div>` : `<div class="callout" style="margin-bottom:16px;background:var(--green-soft);border-color:#c4ddca">✅ すべてのカテゴリが予算内です。この調子でいきましょう。</div>`}

    <div class="summary-cards">
      <div class="summary-card"><div class="label">予算の合計</div><div class="amount">${yen(total)}</div><div class="note">カテゴリ合計</div></div>
      <div class="summary-card expense"><div class="label">今月の支出</div><div class="amount">${yen(totalSpent)}</div><div class="note">予算に対して ${Math.round((totalSpent / total) * 100)}%</div></div>
      <div class="summary-card balance"><div class="label">予算の残り</div><div class="amount">${yen(Math.max(0, total - totalSpent))}</div><div class="note">${total - totalSpent >= 0 ? 'まだ余裕があります' : '予算を超過しています'}</div></div>
    </div>

    <div class="card">
      <h2>カテゴリ別予算</h2>
      ${CATEGORIES.expense.map((c) => {
        const used = spent.get(c.id) ?? 0;
        const budget = state.budgets[c.id] ?? 0;
        const headRight = `<span><label style="font-weight:400;color:var(--ink-soft);font-size:0.85rem">予算 <input type="number" min="0" step="1000" value="${budget}" data-budget="${c.id}" style="width:7.5em;padding:4px 7px;border:1px solid var(--line);border-radius:7px;font:inherit;text-align:right"> 円</label></span>`;
        return budgetBar(c.id, used, budget, { headRight, showSpentInFoot: true });
      }).join('')}
      <p class="empty-note" style="margin-bottom:0">金額を変えると自動で保存されます。予算 0 円のカテゴリは「予算なし」として扱います。</p>
    </div>`;

  app().querySelectorAll('[data-budget]').forEach((input) => {
    input.addEventListener('change', () => {
      setBudget(input.dataset.budget, Number(input.value));
      renderBudget(ym);
    });
  });
}

// ---------- goals ----------
export function renderGoals() {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);

  app().innerHTML = `
    <p class="kicker">貯金目標</p>
    <h1 class="view-title">貯金目標</h1>
    <p class="view-sub">目標ごとに積み立てて、達成までの進み具合を確認できます。</p>

    <div class="summary-cards">
      <div class="summary-card balance"><div class="label">貯めた合計</div><div class="amount">${yen(totalSaved)}</div><div class="note">目標合計 ${yen(totalTarget)} に対して ${totalTarget ? Math.round((totalSaved / totalTarget) * 100) : 0}%</div></div>
      <div class="summary-card"><div class="label">目標の数</div><div class="amount">${state.goals.length}<span class="yen"> 件</span></div><div class="note">達成済み ${state.goals.filter((g) => g.saved >= g.target).length}件</div></div>
      <div class="summary-card"><div class="label">残り合計</div><div class="amount">${yen(Math.max(0, totalTarget - totalSaved))}</div><div class="note">すべての目標を達成するまで</div></div>
    </div>

    <div class="card" style="margin-bottom:16px">
      <h2>目標を追加</h2>
      <form id="goal-form">
        <div class="form-grid">
          <label class="field">目標の名前<input type="text" name="name" required maxlength="40" placeholder="例：車の買い替え"></label>
          <label class="field">目標金額（円）<input type="number" name="target" required min="1000" step="1000" placeholder="例：300000"></label>
        </div>
        <p style="margin:12px 0 0"><button class="button" type="submit">目標を追加する</button></p>
      </form>
    </div>

    <div class="card">
      <h2>目標一覧</h2>
      ${state.goals.length ? state.goals.map((g) => {
        const pct = g.target > 0 ? Math.min(100, Math.round((g.saved / g.target) * 100)) : 0;
        const done = g.saved >= g.target;
        return `<div class="goal-row">
          <div class="row-head"><b>${esc(g.name)}</b><span class="target">${yen(g.saved)} / ${yen(g.target)}</span></div>
          <div class="bar-track"><div class="bar-fill${done ? '' : pct >= 80 ? ' warn' : ''}" style="width:${pct}%"></div></div>
          <div class="row-foot" style="display:flex;justify-content:space-between;font-size:0.8rem;color:var(--ink-soft);margin-top:4px">
            <span>${pct}% ${g.note ? `· ${esc(g.note)}` : ''}</span>
            <span>${done ? '<span class="goal-done">🎉 達成！</span>' : `あと ${yen(g.target - g.saved)}`}</span>
          </div>
          <div class="goal-actions">
            <input type="number" min="100" step="100" placeholder="積立額" data-amount="${g.id}" aria-label="${esc(g.name)}への積立額">
            <button class="button secondary small" data-contribute="${g.id}" type="button">積み立てる</button>
            <button class="icon-button" data-delete-goal="${g.id}" type="button">目標を削除</button>
          </div>
        </div>`;
      }).join('') : '<p class="empty-note">目標はまだありません。上のフォームから追加できます。</p>'}
    </div>`;

  document.getElementById('goal-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(e.target);
    const target = Math.round(Number(data.get('target')));
    const name = String(data.get('name') ?? '').trim();
    if (!name || !target || target <= 0) return;
    addGoal(name, target);
    renderGoals();
  });

  app().querySelectorAll('[data-contribute]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = app().querySelector(`[data-amount="${btn.dataset.contribute}"]`);
      const amount = Math.round(Number(input.value));
      if (!amount || amount <= 0) {
        input.focus();
        return;
      }
      contributeToGoal(btn.dataset.contribute, amount);
      renderGoals();
    });
  });
  app().querySelectorAll('[data-delete-goal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (window.confirm('この目標を削除しますか？')) {
        deleteGoal(btn.dataset.deleteGoal);
        renderGoals();
      }
    });
  });
}

// ---------- report ----------
export function renderReport(ym) {
  const months = lastMonths(ym, 6);
  const rows = months.map((m) => ({ ym: m, ...monthSummary(m) }));
  const byCat = expenseByCategory(ym);
  const totalExpense = rows.find((r) => r.ym === ym)?.expense ?? 0;

  app().innerHTML = `
    <p class="kicker">レポート</p>
    <h1 class="view-title">月次レポート</h1>
    <p class="view-sub">過去6か月の収支と、${monthLabel(ym)}の支出ランキングです。</p>

    <div class="card" style="margin-bottom:16px">
      <h2>過去6か月の収支</h2>
      <table>
        <thead><tr><th>月</th><th class="num">収入</th><th class="num">支出</th><th class="num">収支</th><th class="num">貯蓄率</th></tr></thead>
        <tbody>
          ${rows.map((r) => `<tr>
            <td>${monthLabel(r.ym)}</td>
            <td class="num amount-in">${yen(r.income)}</td>
            <td class="num amount-out">${yen(r.expense)}</td>
            <td class="num ${r.balance >= 0 ? 'amount-in' : 'amount-out'}">${r.balance >= 0 ? '+' : '−'}${yen(Math.abs(r.balance))}</td>
            <td class="num">${r.income > 0 ? `${Math.max(0, Math.round((r.balance / r.income) * 100))}%` : '—'}</td>
          </tr>`).join('')}
          <tr class="report-total">
            <td>合計（6か月）</td>
            <td class="num">${yen(rows.reduce((s, r) => s + r.income, 0))}</td>
            <td class="num">${yen(rows.reduce((s, r) => s + r.expense, 0))}</td>
            <td class="num">${yen(rows.reduce((s, r) => s + r.balance, 0))}</td>
            <td class="num">—</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="grid-2">
      <section class="card">
        <h2>${monthLabel(ym)}の支出ランキング</h2>
        ${byCat.length ? `<table>
          <thead><tr><th>順位</th><th>カテゴリ</th><th class="num">金額</th><th class="num">割合</th></tr></thead>
          <tbody>${byCat.map((row, i) => {
            const cat = categoryById('expense', row.category);
            return `<tr><td>${i + 1}位</td><td><span class="cat-dot" style="background:${cat.color}"></span>${esc(cat.name)}</td><td class="num">${yen(row.amount)}</td><td class="num">${Math.round((row.amount / totalExpense) * 100)}%</td></tr>`;
          }).join('')}</tbody>
        </table>` : '<p class="empty-note">この月の支出はまだありません。</p>'}
      </section>
      <section class="card">
        <h2>家計のふりかえり</h2>
        <p>${reportAdvice(ym)}</p>
        <p><a class="button secondary small" href="#/transactions">明細を見る</a>
        <a class="button secondary small" href="#/budget">予算を見直す</a></p>
      </section>
    </div>`;

  function reportAdvice(currentYm) {
    const cur = monthSummary(currentYm);
    const prev = monthSummary(lastMonths(currentYm, 2)[0]);
    const top = byCat[0];
    const lines = [];
    if (cur.balance >= 0) {
      lines.push(`今月は ${yen(cur.balance)} の黒字です。`);
    } else {
      lines.push(`今月は ${yen(-cur.balance)} の赤字です。支出の見直しをしましょう。`);
    }
    if (prev.expense > 0) {
      const diff = cur.expense - prev.expense;
      lines.push(diff > 0
        ? `支出は先月より ${yen(diff)} 増えています。`
        : `支出は先月より ${yen(-diff)} 減っています。`);
    }
    if (top) {
      const cat = categoryById('expense', top.category);
      lines.push(`いちばん大きい支出は「${cat.name}」の ${yen(top.amount)}（全体の ${Math.round((top.amount / cur.expense) * 100)}%）です。`);
      const budget = state.budgets[top.category] ?? 0;
      if (budget > 0 && top.amount > budget) lines.push(`「${cat.name}」は予算 ${yen(budget)} を超えています。来月の予算か使い方を見直すとよさそうです。`);
    }
    return lines.join(' ');
  }
}
