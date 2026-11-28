// HearthLedger views — every page of the site, rendered from one state object.
// State shape: { purchases, bills, goals, planned } where planned maps a
// category id to its November allowance. Pure rendering: no DOM writes here.

import {
  CATEGORIES, GOALS, TODAY, MONTH_DAYS, DAY_OF_MONTH, BUCKETS,
  incomeTotal,
} from "./data.js";

export function money(n) {
  const v = Math.round(n * 100) / 100;
  return "$" + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function spentOf(state, id) {
  let s = 0;
  for (const p of state.purchases) if (p.category === id) s += p.amount;
  return Math.round(s * 100) / 100;
}

function totalSpent(state) {
  return Math.round(state.purchases.reduce((a, p) => a + p.amount, 0) * 100) / 100;
}

function pill(spent, planned) {
  if (spent > planned) return '<span class="pill over">Over budget</span>';
  if (spent === planned) return '<span class="pill at">Paid in full</span>';
  if (spent / planned >= 0.7) return '<span class="pill nearly">Nearly there</span>';
  return '<span class="pill ok">On track</span>';
}

function bar(pct, cls) {
  const w = Math.max(0, Math.min(100, pct));
  return `<div class="bar"><div class="fill ${cls}" style="width:${w.toFixed(1)}%"></div></div>`;
}

// Hand-built donut: one arc per category, sized by what it cost.
export function donutSVG(state) {
  const colors = {
    housing: "#2f5d3a", groceries: "#c98a1b", utilities: "#4a7fa5",
    transport: "#7a5c8f", dining: "#b4552d", kids: "#3d8a7a",
    health: "#8a6d3b", fun: "#557a3d", clothing: "#96506a", home: "#6b7280",
  };
  const spent = CATEGORIES.map((c) => ({ ...c, spent: spentOf(state, c.id) }));
  const total = spent.reduce((a, c) => a + c.spent, 0) || 1;
  let offset = 25;
  const arcs = spent.filter((c) => c.spent > 0).map((c) => {
    const frac = c.spent / total;
    const dash = `${(frac * 100).toFixed(2)} ${(100 - frac * 100).toFixed(2)}`;
    const el = `<circle r="15.915" cx="21" cy="21" fill="none" stroke="${colors[c.id]}" stroke-width="5" stroke-dasharray="${dash}" stroke-dashoffset="${offset.toFixed(2)}" />`;
    offset -= frac * 100;
    return el;
  }).join("\n      ");
  const legend = spent.filter((c) => c.spent > 0).map((c) =>
    `<li><span class="dot" style="background:${colors[c.id]}"></span>${esc(c.label)} — ${money(c.spent)}</li>`).join("\n      ");
  return `<div class="donut-wrap">
    <svg viewBox="0 0 42 42" class="donut" role="img" aria-label="Spending by category">${arcs}
      <text x="21" y="20" class="donut-num">${money(total)}</text>
      <text x="21" y="25" class="donut-cap">spent in Nov</text>
    </svg>
    <ul class="legend">${legend}</ul>
  </div>`;
}

function kpi(label, value, sub) {
  return `<div class="kpi"><div class="kpi-label">${label}</div><div class="kpi-value">${value}</div><div class="kpi-sub">${sub}</div></div>`;
}

function dueSoon(state) {
  return state.bills
    .filter((b) => !b.paid)
    .slice()
    .sort((a, b) => (a.due < b.due ? -1 : 1))
    .slice(0, 4);
}

export function viewDashboard(state) {
  const spent = totalSpent(state);
  const planned = Math.round(Object.values(state.planned).reduce((a, v) => a + v, 0) * 100) / 100;
  const left = Math.round((planned - spent) * 100) / 100;
  const income = incomeTotal();
  const unassigned = Math.round((income - planned) * 100) / 100;
  const paceExpected = Math.round((planned * DAY_OF_MONTH) / MONTH_DAYS);
  const paceDiff = Math.round((paceExpected - spent) * 100) / 100;
  const daysLeft = MONTH_DAYS - DAY_OF_MONTH;
  const dailyLeft = daysLeft > 0 ? Math.round((left / daysLeft) * 100) / 100 : 0;
  const latest = state.purchases.slice().sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 5);
  const biggest = CATEGORIES.map((c) => ({ ...c, spent: spentOf(state, c.id) }))
    .sort((a, b) => b.spent - a.spent).slice(0, 3);
  return `<h1>November at a glance</h1>
  <p class="lede">The Alvarez household — Maya, Daniel, Sofia and Leo — through ${esc(TODAY)}. Four days left in the month.</p>
  <div class="kpis">
    ${kpi("Income", money(income), "Maya $3,850 + Daniel $1,390")}
    ${kpi("Spent so far", money(spent), `${state.purchases.length} purchases`)}
    ${kpi("Left to spend", money(left), `${money(dailyLeft)} a day for ${daysLeft} days`)}
    ${kpi("Unassigned", money(unassigned), "Income minus the plan")}
  </div>
  <div class="cols">
    <section class="card"><h2>Where the money went</h2>${donutSVG(state)}</section>
    <section class="card"><h2>Spending pace</h2>
      <p>With ${DAY_OF_MONTH} of ${MONTH_DAYS} days gone, a steady pace would have spent ${money(paceExpected)} by now. The family has spent ${money(spent)} — <strong>${money(Math.abs(paceDiff))} ${paceDiff >= 0 ? "ahead of" : "behind"} pace</strong>. Two envelopes are already over: groceries and utilities.</p>
      ${bar((spent / planned) * 100, spent > planned ? "over" : "")}
      <p class="muted">${money(spent)} of the ${money(planned)} plan used (${((spent / planned) * 100).toFixed(1)}%).</p>
      <h3>Biggest categories</h3>
      <ol class="rank">${biggest.map((c) => `<li>${esc(c.label)} — ${money(c.spent)}</li>`).join("")}</ol>
    </section>
  </div>
  <div class="cols">
    <section class="card"><h2>Bills due this week</h2>
      <ul class="bills-mini">${dueSoon(state).map((b) => `<li><span>${esc(b.label)}</span><span>${money(b.amount)} · due ${esc(b.due.slice(5))}</span></li>`).join("")}</ul>
      <p><a href="#/bills">See all bills →</a></p>
    </section>
    <section class="card"><h2>Latest spending</h2>
      <ul class="bills-mini">${latest.map((p) => `<li><span>${esc(p.label)}</span><span>${money(p.amount)} · ${esc(p.date.slice(5))}</span></li>`).join("")}</ul>
      <p><a href="#/transactions">Full ledger →</a></p>
    </section>
  </div>`;
}

export function viewTransactions(state, filter) {
  const cats = CATEGORIES;
  const rows = state.purchases
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .filter((p) => !filter || p.category === filter);
  const label = (id) => (cats.find((c) => c.id === id) || {}).label || id;
  return `<h1>Transactions</h1>
  <p class="lede">Every purchase in November, newest first. Add one below and the dashboard, budgets and reports all move with it.</p>
  <form id="add-tx" class="form-card">
    <label>Date <input type="date" name="date" value="${esc(TODAY)}" required></label>
    <label>What was it? <input type="text" name="label" placeholder="e.g. GreenMart weekly shop" required></label>
    <label>Envelope <select name="category">${cats.map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join("")}</select></label>
    <label>Amount <input type="number" name="amount" step="0.01" min="0.01" placeholder="0.00" required></label>
    <button type="submit">Add purchase</button>
  </form>
  <div class="toolbar">
    <label>Show: <select id="tx-filter">
      <option value="">All envelopes</option>
      ${cats.map((c) => `<option value="${c.id}" ${filter === c.id ? "selected" : ""}>${esc(c.label)}</option>`).join("")}
    </select></label>
    <button data-action="reset" class="ghost">Reset to November</button>
    <span class="muted">${rows.length} rows · ${money(rows.reduce((a, p) => a + p.amount, 0))}</span>
  </div>
  <table class="ledger"><thead><tr><th>Date</th><th>Purchase</th><th>Envelope</th><th class="num">Amount</th><th></th></tr></thead>
  <tbody>${rows.map((p, i) => `<tr><td>${esc(p.date)}</td><td>${esc(p.label)}</td><td>${esc(label(p.category))}</td><td class="num">${money(p.amount)}</td><td><button data-action="delete-tx" data-id="${state.purchases.indexOf(p)}" class="ghost small">Delete</button></td></tr>`).join("")}</tbody></table>`;
}

export function viewBudgets(state) {
  return `<h1>Budgets</h1>
  <p class="lede">Ten envelopes for November. Change any monthly allowance and the plan total moves with it.</p>
  <div class="budget-list">
  ${CATEGORIES.map((c) => {
    const spent = spentOf(state, c.id);
    const planned = state.planned[c.id];
    const pct = planned > 0 ? (spent / planned) * 100 : 0;
    return `<section class="card budget-row">
      <div class="budget-head"><h2>${esc(c.label)}</h2>${pill(spent, planned)}</div>
      <p class="muted">${esc(c.note)}</p>
      ${bar(pct, spent > planned ? "over" : "")}
      <p><strong>${money(spent)}</strong> of ${money(planned)} (${pct.toFixed(0)}%)</p>
      <label class="edit-budget">Monthly allowance $
        <input type="number" data-budget="${c.id}" value="${planned}" min="0" step="1"> <span class="muted">— updates the plan</span></label>
    </section>`;
  }).join("")}
  </div>
  <p class="lede">Plan total: <strong>${money(Object.values(state.planned).reduce((a, v) => a + v, 0))}</strong> of ${money(incomeTotal())} income.</p>`;
}

export function viewGoals(state) {
  const saved = state.goals.reduce((a, g) => a + g.saved, 0);
  const target = state.goals.reduce((a, g) => a + g.target, 0);
  return `<h1>Savings goals</h1>
  <p class="lede">${money(saved)} put aside of a ${money(target)} target — ${(saved / target * 100).toFixed(0)}% of the way there.</p>
  <div class="budget-list">
  ${state.goals.map((g) => {
    const pct = g.target > 0 ? (g.saved / g.target) * 100 : 0;
    const done = g.saved >= g.target;
    return `<section class="card budget-row">
      <div class="budget-head"><h2>${esc(g.label)}</h2>${done ? '<span class="pill ok">Funded</span>' : `<span class="pill nearly">${pct.toFixed(0)}% there</span>`}</div>
      <p class="muted">${esc(g.note)}</p>
      ${bar(pct, "")}
      <p><strong>${money(g.saved)}</strong> of ${money(g.target)}</p>
      ${done ? "" : `<form class="add-money" data-goal="${g.id}"><label>Add $ <input type="number" name="amount" step="1" min="1" max="${g.target - g.saved}" required></label><button type="submit">Add money</button></form>`}
    </section>`;
  }).join("")}
  </div>
  <form id="new-goal" class="form-card"><h2>Start a new goal</h2>
    <label>Goal name <input type="text" name="label" placeholder="e.g. New washing machine" required></label>
    <label>Target $ <input type="number" name="target" step="1" min="1" placeholder="1000" required></label>
    <button type="submit">Create goal</button>
  </form>`;
}

export function viewBills(state) {
  const sorted = state.bills.slice().sort((a, b) => (a.due < b.due ? -1 : 1));
  const unpaid = state.bills.filter((b) => !b.paid);
  const unpaidTotal = Math.round(unpaid.reduce((a, b) => a + b.amount, 0) * 100) / 100;
  return `<h1>Bills</h1>
  <p class="lede">${unpaid.length} bills still to pay — ${money(unpaidTotal)} in total. Mark one paid and it leaves this list.</p>
  <table class="ledger"><thead><tr><th>Bill</th><th>Due</th><th class="num">Amount</th><th>Status</th><th></th></tr></thead>
  <tbody>${sorted.map((b) => `<tr class="${b.paid ? "paid" : ""}"><td>${esc(b.label)}</td><td>${esc(b.due)}</td><td class="num">${money(b.amount)}</td><td>${b.paid ? "Paid" : "To pay"}</td><td>${b.paid ? "" : `<button data-action="pay-bill" data-id="${state.bills.indexOf(b)}" class="small">Mark paid</button>`}</td></tr>`).join("")}</tbody></table>`;
}

function bucketSplit(state) {
  const spent = {};
  for (const c of CATEGORIES) spent[c.id] = 0;
  for (const p of state.purchases) spent[p.category] = +(spent[p.category] + p.amount).toFixed(2);
  const planned = state.planned;
  const sum = (ids, src) => ids.reduce((a, id) => a + (src[id] || 0), 0);
  const income = incomeTotal();
  const needs = sum(BUCKETS.needs, planned);
  const wants = sum(BUCKETS.wants, planned);
  const savings = Math.round((income - needs - wants) * 100) / 100;
  return {
    needs: { planned: needs, pct: (needs / income) * 100 },
    wants: { planned: wants, pct: (wants / income) * 100 },
    savings: { planned: savings, pct: (savings / income) * 100 },
  };
}

export function viewTools(state) {
  const s = bucketSplit(state);
  const income = incomeTotal();
  const goals = state.goals;
  const monthsTo = (g) => {
    const left = g.target - g.saved;
    if (left <= 0) return "funded";
    const perMonth = 150;
    return `about ${Math.ceil(left / perMonth)} months at $150 a month`;
  };
  return `<h1>Tools</h1>
  <p class="lede">Three small calculators that run on this household's own numbers — nothing here is a placeholder.</p>
  <section class="card"><h2>The 50 / 30 / 20 split</h2>
    <p>Half the income for needs, 30% for wants, 20% for savings — that is the rule. Here is how the Alvarez plan actually splits ${money(income)}:</p>
    ${[["Needs", s.needs, 50, "Housing, groceries, utilities, transport, health, kids"], ["Wants", s.wants, 30, "Dining out, fun, clothing"], ["Savings", s.savings, 20, "Whatever is left for goals"]].map(([label, b, target, note]) => `
    <div class="split-row"><div class="split-label"><strong>${label}</strong> — ${money(b.planned)} (${b.pct.toFixed(1)}% of income, target ${target}%)<br><span class="muted">${note}</span></div>
    ${bar(b.pct / 100 * 100 * (100 / 70), "")}
    <p class="muted">${b.pct > target ? `${(b.pct - target).toFixed(1)} points over the target.` : `${(target - b.pct).toFixed(1)} points under the target.`}</p></div>`).join("")}
    <p><strong>The honest read:</strong> needs run hot at ${s.needs.pct.toFixed(1)}% because rent alone is ${(state.planned.housing / income * 100).toFixed(1)}% of income. Wants are lean, which is what keeps the savings line alive.</p>
  </section>
  <section class="card"><h2>When will each goal be funded?</h2>
    <ul class="bills-mini">${goals.map((g) => `<li><span>${esc(g.label)}</span><span>${money(g.target - g.saved)} to go · ${monthsTo(g)}</span></li>`).join("")}</ul>
    <p class="muted">At $150 a month per goal. Add money on the Goals page and these dates move.</p>
  </section>
  <section class="card"><h2>What if we cut back?</h2>
    <p>Drag the slider: if dining out and fun were cut by this much, how much extra would reach the goals each month?</p>
    <label>Cut dining + fun by <output id="cut-out">20</output>% <input type="range" id="cut-slider" min="0" max="100" step="5" value="20"></label>
    <p id="cut-result"></p>
  </section>`;
}

export function viewReports(state) {
  const spent = {};
  for (const c of CATEGORIES) spent[c.id] = 0;
  for (const p of state.purchases) spent[p.category] = +(spent[p.category] + p.amount).toFixed(2);
  const nov = Math.round(Object.values(spent).reduce((a, v) => a + v, 0) * 100) / 100;
  const oct = Math.round(CATEGORIES.reduce((a, c) => a + c.october, 0) * 100) / 100;
  const diff = Math.round((nov - oct) * 100) / 100;
  const maxV = Math.max(...CATEGORIES.map((c) => Math.max(spent[c.id], c.october)), 1);
  const rows = CATEGORIES.map((c) => {
    const d = Math.round((spent[c.id] - c.october) * 100) / 100;
    return { label: c.label, nov: spent[c.id], oct: c.october, diff: d };
  }).sort((a, b) => a.diff - b.diff);
  return `<h1>Reports — November vs October</h1>
  <p class="lede">November cost ${money(nov)} against October's ${money(oct)} — ${diff <= 0 ? "down" : "up"} ${money(Math.abs(diff))} (${(Math.abs(diff) / oct * 100).toFixed(1)}%).</p>
  <section class="card"><h2>By envelope</h2>
  ${rows.map((r) => `<div class="compare-row"><span class="compare-label">${esc(r.label)}</span>
    <div class="compare-bars">
      <div class="compare-bar nov" style="width:${(r.nov / maxV * 100).toFixed(1)}%"></div>
      <div class="compare-bar oct" style="width:${(r.oct / maxV * 100).toFixed(1)}%"></div>
    </div>
    <span class="compare-nums">${money(r.nov)} vs ${money(r.oct)} — <strong>${r.diff <= 0 ? "−" : "+"}${money(Math.abs(r.diff))}</strong></span></div>`).join("")}
  <p class="muted"><span class="swatch nov"></span> November &nbsp; <span class="swatch oct"></span> October</p></section>
  <section class="card"><h2>What moved</h2>
    <p>Clothing fell the most (${money(71.05)} under October) after a bigger October, and transport was next (${money(58.40)} under October) because Daniel worked from home for two weeks and the second car stayed parked. Groceries rose ${money(776.1 - 742.8)} — Sofia's birthday week, three big shops in seven days, and the envelope is now over. Utilities are over too, by ${money(287.6 - 265)}: the heating came on early this year. The month is ${money(Math.abs(diff))} cheaper than October overall, and the gap is the car staying home.</p>
  </section>`;
}

export function viewNotFound() {
  return `<h1>That page is not in the ledger</h1>
  <p class="lede">HearthLedger has seven sections: Dashboard, Transactions, Budgets, Savings goals, Bills, Tools and Reports.</p>
  <p><a href="#/">Back to the dashboard →</a></p>`;
}

export const ROUTES = {
  "/": viewDashboard,
  "/transactions": viewTransactions,
  "/budgets": viewBudgets,
  "/goals": viewGoals,
  "/bills": viewBills,
  "/tools": viewTools,
  "/reports": viewReports,
};
