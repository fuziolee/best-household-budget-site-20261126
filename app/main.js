// Dompet Keluarga — router hash + semua interaksi. Tanpa network request:
// state hanya dibaca/ditulis ke localStorage. window.__shotReady menandai render selesai.

import { CATEGORIES, loadState, resetState, saveState, uid } from './data.js';
import { drawDonut, drawTrend } from './charts.js';
import { dashboard, kalkulator, notFound, pengeluaran, tabungan, tips } from './views.js';

const app = document.getElementById('app');
let state = loadState();
let tipFilter = 'semua';
let editingExpense = null;

function setActiveNav(route) {
  document.querySelectorAll('[data-nav]').forEach((a) => {
    a.classList.toggle('active', a.dataset.nav === route);
  });
}

function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  const [path] = hash.slice(2).split('?');
  let route = 'dashboard';
  let html;
  if (path === '' || path === '/') { html = dashboard(state); }
  else if (path === 'kalkulator') { route = 'kalkulator'; html = kalkulator(state); }
  else if (path === 'pengeluaran') { route = 'pengeluaran'; html = pengeluaran(state, editingExpense); }
  else if (path === 'tabungan') { route = 'tabungan'; html = tabungan(state); }
  else if (path === 'tips') { route = 'tips'; html = tips(state, tipFilter); }
  else { html = notFound(); }
  setActiveNav(route);
  app.innerHTML = html;
  if (route === 'dashboard') {
    const donut = document.getElementById('donut');
    const trend = document.getElementById('trend');
    if (donut) {
      const byCat = {};
      for (const c of CATEGORIES) byCat[c.id] = 0;
      for (const e of state.expenses) byCat[e.category] = (byCat[e.category] || 0) + (Number(e.amount) || 0);
      drawDonut(donut, CATEGORIES.map((c) => ({ name: c.name, value: byCat[c.id], color: c.color })).filter((s) => s.value > 0));
    }
    if (trend) drawTrend(trend, state.trend);
  }
  wire(route);
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function readNumber(input) {
  const v = Number(input.value);
  return Number.isFinite(v) && v >= 0 ? Math.round(v) : 0;
}

function wire(route) {
  if (route === 'kalkulator') {
    const btn = document.getElementById('calc-btn');
    if (btn) btn.addEventListener('click', () => {
      document.querySelectorAll('[data-income]').forEach((input) => {
        const item = state.income.find((i) => i.id === input.dataset.income);
        if (item) item.amount = readNumber(input);
      });
      document.querySelectorAll('[data-budget]').forEach((input) => {
        state.budget[input.dataset.budget] = readNumber(input);
      });
      saveState(state);
      render();
    });
    const reset = document.getElementById('calc-reset');
    if (reset) reset.addEventListener('click', () => {
      state = resetState();
      saveState(state);
      render();
    });
  }
  if (route === 'pengeluaran') {
    const form = document.getElementById('expense-form');
    if (form) form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const msg = document.getElementById('exp-msg');
      const desc = document.getElementById('exp-desc').value.trim();
      const amount = readNumber(document.getElementById('exp-amount'));
      const date = document.getElementById('exp-date').value;
      const category = document.getElementById('exp-cat').value;
      if (!desc || amount < 1000 || !date || !CATEGORIES.some((c) => c.id === category)) {
        if (msg) msg.textContent = 'Lengkapi keterangan, jumlah minimal Rp 1.000, tanggal, dan kategori yang benar.';
        return;
      }
      const id = document.getElementById('exp-id').value;
      if (id) {
        const item = state.expenses.find((e) => e.id === id);
        if (item) { item.desc = desc; item.amount = amount; item.date = date; item.category = category; }
        editingExpense = null;
      } else {
        state.expenses.push({ id: uid('e'), date, desc, category, amount });
      }
      saveState(state);
      render();
    });
    const cancel = document.getElementById('exp-cancel');
    if (cancel) cancel.addEventListener('click', () => { editingExpense = null; render(); });
    app.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => {
      editingExpense = b.dataset.edit;
      render();
      const f = document.getElementById('exp-desc');
      if (f) f.focus();
    }));
    app.querySelectorAll('[data-delete]').forEach((b) => b.addEventListener('click', () => {
      state.expenses = state.expenses.filter((e) => e.id !== b.dataset.delete);
      saveState(state);
      render();
    }));
  }
  if (route === 'tabungan') {
    app.querySelectorAll('[data-add-fund]').forEach((b) => b.addEventListener('click', () => {
      const goal = state.goals.find((g) => g.id === b.dataset.addFund);
      if (!goal) return;
      goal.saved = Math.min(goal.target, goal.saved + Number(b.dataset.amount));
      saveState(state);
      render();
    }));
    const form = document.getElementById('goal-form');
    if (form) form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const msg = document.getElementById('goal-msg');
      const name = document.getElementById('goal-name').value.trim();
      const target = readNumber(document.getElementById('goal-target'));
      const saved = readNumber(document.getElementById('goal-saved'));
      const note = document.getElementById('goal-note').value.trim();
      if (!name || target < 100000 || saved > target) {
        if (msg) msg.textContent = 'Nama target wajib diisi, target minimal Rp 100.000, dan dana terkumpul tidak boleh melebihi target.';
        return;
      }
      state.goals.push({ id: uid('g'), name, target, saved, note: note || 'Target baru.' });
      saveState(state);
      render();
    });
  }
  if (route === 'tips') {
    app.querySelectorAll('[data-tip-cat]').forEach((b) => b.addEventListener('click', () => {
      tipFilter = b.dataset.tipCat;
      render();
    }));
  }
}

window.addEventListener('hashchange', render);
render();
