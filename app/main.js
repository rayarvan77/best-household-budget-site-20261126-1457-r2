// HearthLedger app shell — hash router, state, and every control on the site.
// The ledger lives in localStorage, so a purchase added on Tuesday is still
// there on Thursday. "Reset to November" restores the original 24 purchases.

import {
  CATEGORIES, PURCHASES, BILLS, GOALS, TODAY,
} from "./data.js";
import { ROUTES, viewNotFound, money } from "./views.js";

const STORE_KEY = "hearthledger-nov-2026";

function freshState() {
  return {
    purchases: PURCHASES.map((p) => ({ ...p })),
    bills: BILLS.map((b) => ({ ...b })),
    goals: GOALS.map((g) => ({ ...g })),
    planned: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.planned])),
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.purchases) || !Array.isArray(parsed.bills)) return freshState();
    return parsed;
  } catch {
    return freshState();
  }
}

let state = loadState();
let txFilter = "";

function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    // Private mode or a full store: the page still works for this visit.
  }
}

function route() {
  const hash = window.location.hash || "#/";
  return hash.replace(/^#/, "") || "/";
}

function render() {
  const app = document.getElementById("app");
  const r = route();
  const view = ROUTES[r] || viewNotFound;
  app.innerHTML = r === "/transactions" ? view(state, txFilter) : view(state);
  document.querySelectorAll("nav a").forEach((a) => {
    const href = a.getAttribute("href") || "";
    a.classList.toggle("active", href === `#${r}` || (r === "/" && href === "#/"));
  });
  bindPage();
  window.scrollTo(0, 0);
}

function bindPage() {
  const txForm = document.getElementById("add-tx");
  if (txForm) {
    txForm.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const fd = new FormData(txForm);
      const amount = Math.round(parseFloat(fd.get("amount")) * 100) / 100;
      if (!amount || amount <= 0) return;
      state.purchases.push({
        date: fd.get("date") || TODAY,
        label: String(fd.get("label")).trim(),
        category: fd.get("category"),
        amount,
      });
      save();
      render();
    });
  }
  const filter = document.getElementById("tx-filter");
  if (filter) {
    filter.addEventListener("change", () => {
      txFilter = filter.value;
      render();
    });
  }
  document.querySelectorAll(".add-money").forEach((form) => {
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const fd = new FormData(form);
      const amount = Math.round(parseFloat(fd.get("amount")) * 100) / 100;
      const goal = state.goals.find((g) => g.id === form.dataset.goal);
      if (!goal || !amount || amount <= 0) return;
      goal.saved = Math.min(goal.target, Math.round((goal.saved + amount) * 100) / 100);
      save();
      render();
    });
  });
  const goalForm = document.getElementById("new-goal");
  if (goalForm) {
    goalForm.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const fd = new FormData(goalForm);
      const target = Math.round(parseFloat(fd.get("target")) * 100) / 100;
      if (!target || target <= 0) return;
      state.goals.push({
        id: `goal-${Date.now()}`,
        label: String(fd.get("label")).trim(),
        saved: 0,
        target,
        note: "Started today",
      });
      save();
      render();
    });
  }
  document.querySelectorAll("[data-budget]").forEach((input) => {
    input.addEventListener("change", () => {
      const v = Math.round(parseFloat(input.value) * 100) / 100;
      if (Number.isFinite(v) && v >= 0) {
        state.planned[input.dataset.budget] = v;
        save();
        render();
      }
    });
  });
  const slider = document.getElementById("cut-slider");
  if (slider) {
    const update = () => {
      const pct = parseInt(slider.value, 10);
      document.getElementById("cut-out").textContent = String(pct);
      const base = state.planned.dining + state.planned.fun;
      const extra = Math.round(((base * pct) / 100) * 100) / 100;
      document.getElementById("cut-result").textContent =
        `Cutting ${pct}% of dining out and fun frees ${money(extra)} a month — enough to fund the family vacation in ${extra > 0 ? Math.ceil(1650 / extra) : "—"} months, or to close the emergency-fund gap ${extra > 0 ? Math.ceil((5000 - 4250) / extra) : "—"} months sooner.`;
    };
    slider.addEventListener("input", update);
    update();
  }
}

document.addEventListener("click", (ev) => {
  const btn = ev.target.closest("[data-action]");
  if (!btn) return;
  const action = btn.dataset.action;
  if (action === "delete-tx") {
    const idx = parseInt(btn.dataset.id, 10);
    if (Number.isInteger(idx) && state.purchases[idx]) {
      state.purchases.splice(idx, 1);
      save();
      render();
    }
  }
  if (action === "pay-bill") {
    const idx = parseInt(btn.dataset.id, 10);
    if (Number.isInteger(idx) && state.bills[idx]) {
      state.bills[idx].paid = true;
      save();
      render();
    }
  }
  if (action === "reset") {
    state = freshState();
    txFilter = "";
    save();
    render();
  }
});

window.addEventListener("hashchange", render);
render();
