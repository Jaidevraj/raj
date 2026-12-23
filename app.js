/* ==========================================================================
   FinFlow — Interactive Application Controller & State Engine
   ========================================================================== */

(function () {
  const {
    CURRENCIES,
    CATEGORIES,
    BUDGET_CATEGORY_ORDER,
    QUOTES,
    icon,
    toISODate,
    makeFutureDate,
    buildEmptyState,
    buildSeedState,
    formatCurrency,
    formatDatePretty,
    formatMonthTitle,
    formatMonthShort,
    monthKey,
    escapeHtml
  } = window.FinFlowData;

  const Charts = window.FinFlowCharts;
  const STORAGE_KEY = "finflow_state_v2";
  const LEGACY_KEYS = ["finflow_state_v1"];

  const VIEW_META = {
    dashboard: { title: "Dashboard", subtitle: "Overview of your calm financial flow" },
    transactions: { title: "Transactions", subtitle: "Search, filter, and manage your full ledger" },
    budgets: { title: "Budgets", subtitle: "Monthly limits, spending health, and bills" },
    goals: { title: "Goals", subtitle: "Visual milestones for what matters most" },
    analytics: { title: "Analytics", subtitle: "Trends, smart insights, and planning calculators" },
    settings: { title: "Settings", subtitle: "Currency, theme, presets, and private backups" }
  };

  let state = loadState();
  let currentView = "dashboard";
  let activeYear = new Date().getFullYear();
  let activeMonth = new Date().getMonth();
  let dashChartMode = "bar";
  let analyticsChartMode = "bar";
  let calcTab = "sip";
  let counterTargets = {};
  let confirmCallback = null;
  let lastDeletedTx = null;

  /* ---------------- Persistence ---------------- */
  function loadState() {
    LEGACY_KEYS.forEach((k) => { try { localStorage.removeItem(k); } catch (_) { /* ignore */ } });
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.transactions)) {
          return {
            ...buildEmptyState(),
            ...parsed,
            budgets: parsed.budgets || buildEmptyState().budgets,
            goals: Array.isArray(parsed.goals) ? parsed.goals : [],
            bills: Array.isArray(parsed.bills) ? parsed.bills : [],
            presets: Array.isArray(parsed.presets) ? parsed.presets : buildEmptyState().presets
          };
        }
      }
    } catch (_) { /* ignore storage errors */ }
    const fresh = buildEmptyState();
    saveStateObj(fresh);
    return fresh;
  }

  function saveStateObj(obj) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(obj)); } catch (_) { /* ignore */ }
  }

  function saveState() {
    saveStateObj(state);
  }

  /* ---------------- Helpers ---------------- */
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));
  const fmt = (val, opts) => formatCurrency(val, state.currency, opts);

  function catMeta(name) {
    return CATEGORIES[name] || { label: name || "Other", icon: "wallet", color: "#64748B", bg: "rgba(100,116,139,0.14)", type: "expense" };
  }

  function txInMonth(y, m) {
    const key = monthKey(y, m);
    return state.transactions.filter((t) => (t.date || "").startsWith(key));
  }

  function monthTotals(y, m) {
    const list = txInMonth(y, m);
    let income = 0, expense = 0;
    list.forEach((t) => {
      if (t.type === "income") income += Number(t.amount) || 0;
      else expense += Number(t.amount) || 0;
    });
    return { income, expense, savings: income - expense, list };
  }

  function allTimeBalance() {
    return state.transactions.reduce((acc, t) => acc + (t.type === "income" ? Number(t.amount) || 0 : -(Number(t.amount) || 0)), 0);
  }

  function categorySpentInMonth(cat, y, m) {
    const key = monthKey(y, m);
    return state.transactions
      .filter((t) => t.type === "expense" && t.category === cat && (t.date || "").startsWith(key))
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  }

  function buildSixMonthSeries() {
    const series = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(activeYear, activeMonth - i, 1);
      const y = d.getFullYear();
      const m = d.getMonth();
      const totals = monthTotals(y, m);
      series.push({
        label: formatMonthShort(y, m),
        fullLabel: formatMonthTitle(y, m),
        income: totals.income,
        expense: totals.expense,
        savings: totals.savings,
        isActive: i === 0
      });
    }
    return series;
  }

  function animateCounter(el, target) {
    if (!el) return;
    const key = el.id;
    const start = Number(counterTargets[key] ?? 0);
    counterTargets[key] = target;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || start === target) {
      el.textContent = fmt(target);
      return;
    }
    const dur = 540;
    const t0 = performance.now();
    function step(now) {
      const p = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      const cur = start + (target - start) * eased;
      el.textContent = fmt(cur);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = fmt(target);
    }
    requestAnimationFrame(step);
  }

  /* ---------------- Icon Hydration ---------------- */
  function hydrateIcons(root = document) {
    root.querySelectorAll("[data-icon]").forEach((el) => {
      el.innerHTML = icon(el.dataset.icon);
    });
  }

  /* ---------------- Theme & Currency ---------------- */
  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    const isDark = state.theme === "dark";
    const themeIcon = isDark ? "sun" : "moon";
    ["#sidebarThemeBtn", "#mobileThemeBtn"].forEach((sel) => {
      const btn = $(sel);
      if (btn) btn.innerHTML = icon(themeIcon);
    });
    const sw = $("#settingsThemeToggle");
    if (sw) {
      sw.classList.toggle("on", isDark);
      sw.setAttribute("aria-checked", String(isDark));
    }
  }

  function toggleTheme() {
    state.theme = state.theme === "dark" ? "light" : "dark";
    saveState();
    applyTheme();
  }

  function populateCurrencySelectors() {
    const html = Object.values(CURRENCIES)
      .map((c) => `<option value="${c.code}">${c.code} (${c.symbol})</option>`)
      .join("");
    const fullHtml = Object.values(CURRENCIES)
      .map((c) => `<option value="${c.code}">${c.label}</option>`)
      .join("");
    const sc = $("#sidebarCurrency");
    const st = $("#settingsCurrencySelect");
    if (sc) { sc.innerHTML = html; sc.value = state.currency; }
    if (st) { st.innerHTML = fullHtml; st.value = state.currency; }
    const sym = $("#txCurrencySymbol");
    if (sym) sym.textContent = (CURRENCIES[state.currency] || CURRENCIES.INR).symbol;
    const fx = $("#convertFxCheckbox");
    if (fx) fx.checked = Boolean(state.convertFx);
  }

  function changeCurrency(newCode) {
    if (!CURRENCIES[newCode] || newCode === state.currency) return;
    const oldCfg = CURRENCIES[state.currency];
    const newCfg = CURRENCIES[newCode];
    if (state.convertFx && oldCfg && newCfg) {
      const factor = newCfg.rateFromINR / oldCfg.rateFromINR;
      const round = (v) => newCfg.decimals === 0 ? Math.round(v * factor) : Math.round(v * factor * 100) / 100;
      state.transactions.forEach((t) => { t.amount = round(t.amount); });
      Object.keys(state.budgets).forEach((k) => { state.budgets[k] = round(state.budgets[k]); });
      state.goals.forEach((g) => { g.target = round(g.target); g.saved = round(g.saved); });
      state.bills.forEach((b) => { b.amount = round(b.amount); });
      state.presets.forEach((p) => { p.amount = round(p.amount); });
    }
    state.currency = newCode;
    saveState();
    populateCurrencySelectors();
    renderAll();
    showToast("Currency Updated", `Display set to ${newCfg.label}`, "success");
  }

  /* ---------------- Toast Notifications ---------------- */
  function showToast(title, message, variant = "success", action = null) {
    const stack = $("#toastStack");
    if (!stack) return;
    const el = document.createElement("div");
    el.className = `toast toast-${variant}`;
    const ic = variant === "danger" ? "alert" : variant === "warning" ? "bell" : "check";
    el.innerHTML = `
      <span class="toast-icon">${icon(ic)}</span>
      <div class="toast-body">
        <strong>${escapeHtml(title)}</strong>
        <span>${escapeHtml(message)}</span>
      </div>
      ${action ? `<button type="button" class="toast-action">${escapeHtml(action.label)}</button>` : ""}
    `;
    if (action && action.onClick) {
      el.querySelector(".toast-action").addEventListener("click", () => {
        action.onClick();
        el.remove();
      });
    }
    stack.appendChild(el);
    setTimeout(() => {
      el.classList.add("out");
      setTimeout(() => el.remove(), 240);
    }, action ? 5200 : 3800);
  }

  function checkBudgetAlert(category, txDate) {
    const limit = Number(state.budgets[category]);
    if (!limit || limit <= 0) return;
    const [y, m] = txDate.split("-").map(Number);
    const spent = categorySpentInMonth(category, y, m - 1);
    const pct = Math.round((spent / limit) * 100);
    if (pct > 100) {
      showToast(
        `${category} Budget Exceeded (${pct}%)`,
        `You've spent ${fmt(spent)} of your ${fmt(limit)} monthly limit.`,
        "danger"
      );
    } else if (pct >= 80) {
      showToast(
        `${category} Budget Alert (${pct}%)`,
        pct === 100
          ? `You've reached 100% of your ${fmt(limit)} limit.`
          : `Approaching limit: ${fmt(limit - spent)} remaining this month.`,
        "warning"
      );
    }
  }

  /* ---------------- Navigation ---------------- */
  function switchView(view) {
    if (!VIEW_META[view]) view = "dashboard";
    currentView = view;
    $$(".view").forEach((v) => v.classList.toggle("active", v.dataset.view === view));
    $$("[data-nav]").forEach((btn) => {
      if (btn.classList.contains("nav-item") || btn.classList.contains("bottom-nav-item")) {
        btn.classList.toggle("active", btn.dataset.nav === view);
      }
    });
    const meta = VIEW_META[view];
    const t = $("#topbarTitle");
    const s = $("#topbarSubtitle");
    if (t) t.textContent = meta.title;
    if (s) s.textContent = meta.subtitle;
    Charts.hideTooltip();
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (location.hash !== `#${view}`) history.replaceState(null, "", `#${view}`);
    renderAll();
    observeReveals();
  }

  /* ---------------- Scroll Reveal ---------------- */
  let revealObs = null;
  function observeReveals() {
    const els = $$(".view.active .reveal:not(.in-view)");
    if (!els.length) return;
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("in-view"));
      return;
    }
    if (!revealObs) {
      revealObs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            revealObs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.08 });
    }
    els.forEach((el) => revealObs.observe(el));
  }

  /* ---------------- Modals ---------------- */
  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add("open");
    el.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove("open");
    el.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function openConfirm(title, message, onConfirm, confirmLabel = "Confirm") {
    $("#confirmModalTitle").textContent = title;
    $("#confirmModalMessage").textContent = message;
    $("#confirmActionBtn").textContent = confirmLabel;
    confirmCallback = onConfirm;
    openModal("confirmModalBackdrop");
  }

  /* ---------------- Transaction Modal ---------------- */
  let modalTxType = "expense";

  function renderTxCategoryPicker(selectedCat) {
    const picker = $("#txCategoryPicker");
    const cats = Object.entries(CATEGORIES).filter(([, m]) => m.type === modalTxType);
    const chosen = selectedCat && cats.some(([k]) => k === selectedCat) ? selectedCat : cats[0][0];
    $("#txCategoryInput").value = chosen;
    picker.innerHTML = cats.map(([key, m]) => `
      <button type="button" class="cat-chip-btn ${key === chosen ? "active" : ""}" data-cat="${escapeHtml(key)}">
        ${icon(m.icon)} <span>${escapeHtml(m.label)}</span>
      </button>
    `).join("");
    picker.querySelectorAll(".cat-chip-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        picker.querySelectorAll(".cat-chip-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        $("#txCategoryInput").value = btn.dataset.cat;
      });
    });
  }

  function setModalTxType(type, selectedCat = null) {
    modalTxType = type;
    $$("#txForm .type-btn").forEach((b) => b.classList.toggle("active", b.dataset.txType === type));
    renderTxCategoryPicker(selectedCat);
  }

  function openTxModal(opts = {}) {
    const isEdit = Boolean(opts.tx);
    $("#txModalTitle").textContent = isEdit ? "Edit Transaction" : "Add Transaction";
    $("#txSubmitBtn").textContent = isEdit ? "Update Transaction" : "Save Transaction";
    $("#txIdInput").value = isEdit ? opts.tx.id : "";
    $("#txTitleInput").value = isEdit ? opts.tx.title : (opts.title || "");
    $("#txAmountInput").value = isEdit ? opts.tx.amount : (opts.amount || "");
    $("#txDateInput").value = isEdit ? opts.tx.date : toISODate(new Date());
    $("#txMethodInput").value = isEdit ? opts.tx.method : (opts.method || "UPI");
    $("#txNoteInput").value = isEdit ? (opts.tx.note || "") : "";
    $("#txCurrencySymbol").textContent = (CURRENCIES[state.currency] || CURRENCIES.INR).symbol;
    setModalTxType(isEdit ? opts.tx.type : (opts.type || "expense"), isEdit ? opts.tx.category : opts.category);
    openModal("txModalBackdrop");
    setTimeout(() => $("#txTitleInput").focus(), 100);
  }

  function handleTxSubmit(e) {
    e.preventDefault();
    const id = $("#txIdInput").value;
    const title = $("#txTitleInput").value.trim();
    const amount = parseFloat($("#txAmountInput").value);
    const category = $("#txCategoryInput").value;
    const date = $("#txDateInput").value;
    const method = $("#txMethodInput").value;
    const note = $("#txNoteInput").value.trim();

    if (!title || !Number.isFinite(amount) || amount <= 0 || !date) return;

    if (id) {
      const idx = state.transactions.findIndex((t) => t.id === id);
      if (idx !== -1) {
        state.transactions[idx] = { ...state.transactions[idx], title, amount, type: modalTxType, category, date, method, note };
        showToast("Transaction Updated", `${title} · ${fmt(amount)}`, "success");
      }
    } else {
      const newTx = {
        id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title, amount, type: modalTxType, category, date, method, note
      };
      state.transactions.unshift(newTx);
      showToast(
        modalTxType === "income" ? "Income Logged" : "Expense Logged",
        `${title} · ${fmt(amount)}`,
        "success"
      );
      if (modalTxType === "expense") checkBudgetAlert(category, date);
    }

    saveState();
    closeModal("txModalBackdrop");
    renderAll();
  }

  function deleteTransaction(id, rowEl) {
    const idx = state.transactions.findIndex((t) => t.id === id);
    if (idx === -1) return;
    lastDeletedTx = state.transactions[idx];
    if (rowEl) rowEl.classList.add("removing");
    setTimeout(() => {
      state.transactions = state.transactions.filter((t) => t.id !== id);
      saveState();
      renderAll();
      showToast("Transaction Deleted", `${lastDeletedTx.title} removed.`, "warning", {
        label: "Undo",
        onClick: () => {
          if (lastDeletedTx) {
            state.transactions.unshift(lastDeletedTx);
            lastDeletedTx = null;
            saveState();
            renderAll();
          }
        }
      });
    }, rowEl ? 220 : 0);
  }

  /* ---------------- Render Functions ---------------- */
  function renderNavCounts() {
    const countEl = $("#navTxCount");
    if (countEl) countEl.textContent = String(state.transactions.length);

    const hasAlert = BUDGET_CATEGORY_ORDER.some((cat) => {
      const limit = Number(state.budgets[cat]) || 0;
      if (!limit) return false;
      return categorySpentInMonth(cat, activeYear, activeMonth) / limit >= 0.8;
    });
    const dot = $("#navBudgetAlertDot");
    if (dot) dot.classList.toggle("hidden", !hasAlert);
  }

  function renderDashboard() {
    const totals = monthTotals(activeYear, activeMonth);
    const balance = allTimeBalance();
    const rate = totals.income > 0 ? Math.round((totals.savings / totals.income) * 100) : 0;

    animateCounter($("#kpiBalance"), balance);
    animateCounter($("#kpiIncome"), totals.income);
    animateCounter($("#kpiExpenses"), totals.expense);
    animateCounter($("#kpiSavings"), totals.savings);

    const chip = $("#heroSavingsRateChip");
    if (chip) {
      chip.textContent = totals.income === 0 && totals.expense === 0 ? "No entries yet" : `${rate}% saved`;
      chip.className = `status-chip ${totals.income === 0 && totals.expense === 0 ? "chip-slate" : rate >= 25 ? "chip-emerald" : rate >= 10 ? "chip-amber" : "chip-coral"}`;
    }
    const mName = formatMonthTitle(activeYear, activeMonth);
    $("#kpiIncomeMeta").textContent = `${totals.list.filter((t) => t.type === "income").length} inflow entries in ${formatMonthShort(activeYear, activeMonth)}`;
    $("#kpiExpenseMeta").textContent = `${totals.list.filter((t) => t.type === "expense").length} expense entries in ${formatMonthShort(activeYear, activeMonth)}`;
    $("#kpiSavingsMeta").textContent = totals.income === 0 && totals.expense === 0
      ? `Add income & expenses for ${mName}`
      : totals.savings >= 0
        ? `Healthy surplus for ${mName}`
        : `Deficit of ${fmt(Math.abs(totals.savings))} in ${mName}`;
    $("#dashDonutSub").textContent = `Expense distribution · ${mName}`;

    // Sparkline from 6-month cumulative balance trend
    const series = buildSixMonthSeries();
    Charts.renderSparkline($("#heroSparkline"), series.map((s) => s.savings), "#10B981");

    // Quick Presets
    const presetEl = $("#presetChips");
    if (presetEl) {
      presetEl.innerHTML = state.presets.map((p) => `
        <button type="button" class="preset-chip" data-preset-id="${escapeHtml(p.id)}">
          ${icon(p.icon || catMeta(p.category).icon)}
          <span>${escapeHtml(p.title)}</span>
          <small>${escapeHtml(fmt(p.amount))}</small>
        </button>
      `).join("");
      presetEl.querySelectorAll(".preset-chip").forEach((btn) => {
        btn.addEventListener("click", () => {
          const p = state.presets.find((x) => x.id === btn.dataset.presetId);
          if (!p) return;
          const today = toISODate(new Date());
          state.transactions.unshift({
            id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            title: p.title,
            amount: Number(p.amount),
            type: "expense",
            category: p.category,
            date: today,
            method: p.method || "UPI",
            note: "Quick-logged from preset"
          });
          saveState();
          renderAll();
          showToast("Quick Logged", `${p.title} · ${fmt(p.amount)} added.`, "success");
          checkBudgetAlert(p.category, today);
        });
      });
    }

    // Charts
    Charts.renderTrendChart($("#dashTrendChart"), series, dashChartMode, state.currency);
    Charts.renderDonutChart($("#dashDonutChart"), buildDonutItems(totals.list), state.currency);

    // Mini Budget Health
    const miniBudgets = $("#dashBudgetList");
    if (miniBudgets) {
      miniBudgets.innerHTML = BUDGET_CATEGORY_ORDER.slice(0, 5).map((cat) => {
        const meta = catMeta(cat);
        const spent = categorySpentInMonth(cat, activeYear, activeMonth);
        const limit = Number(state.budgets[cat]) || 0;
        const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
        const fillClass = limit === 0 ? "progress-healthy" : pct > 100 ? "progress-danger" : pct >= 80 ? "progress-warning" : "progress-healthy";
        const chipCls = limit === 0 ? "chip-slate" : pct > 100 ? "chip-coral" : pct >= 80 ? "chip-amber" : "chip-emerald";
        const badge = limit === 0 ? "No limit" : pct > 100 ? "Over" : pct === 100 ? "Full" : pct >= 80 ? "Alert" : `${pct}%`;
        return `
          <div class="budget-mini-item">
            <div class="budget-mini-top">
              <span class="budget-cat-name">
                <span class="cat-dot-icon" style="background:${meta.bg};color:${meta.color}">${icon(meta.icon)}</span>
                ${escapeHtml(cat)}
              </span>
              <span class="tabular" style="display:flex;align-items:center;gap:8px;">
                <span style="font-size:0.78rem;color:var(--text-muted)">${escapeHtml(fmt(spent))} / ${escapeHtml(fmt(limit))}</span>
                <span class="status-chip ${chipCls}">${badge}</span>
              </span>
            </div>
            <div class="progress-track">
              <div class="progress-fill ${fillClass}" data-width="${Math.min(100, pct)}"></div>
            </div>
          </div>`;
      }).join("");
      requestAnimationFrame(() => {
        miniBudgets.querySelectorAll(".progress-fill").forEach((bar) => {
          bar.style.width = `${bar.dataset.width}%`;
        });
      });
    }

    // Recurring Bills
    renderBillsInto($("#billsList"));

    // Goals Preview
    renderGoalsCards($("#dashGoalsGrid"), state.goals.slice(0, 4), true);

    // Recent Transactions
    const recentEl = $("#dashRecentTxList");
    if (recentEl) {
      const recent = [...state.transactions]
        .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
        .slice(0, 6);
      if (!recent.length) {
        recentEl.innerHTML = `<div class="chart-empty">No transactions yet. Click <strong>Add Expense</strong> above to start tracking.</div>`;
      } else {
        recentEl.innerHTML = recent.map((t) => {
          const m = catMeta(t.category);
          const sign = t.type === "income" ? "+" : "-";
          return `
            <div class="tx-row" data-tx-row="${escapeHtml(t.id)}">
              <div class="tx-icon-circle" style="background:${m.bg};color:${m.color}">${icon(m.icon)}</div>
              <div class="tx-main">
                <strong>${escapeHtml(t.title)}</strong>
                <span>${escapeHtml(t.category)} · ${escapeHtml(t.method)} · ${escapeHtml(formatDatePretty(t.date))}</span>
              </div>
              <div class="tx-amt tabular ${t.type === "income" ? "income-text" : "expense-text"}">${sign}${escapeHtml(fmt(t.amount))}</div>
              <div class="row-actions">
                <button type="button" class="row-action-btn" data-edit-tx="${escapeHtml(t.id)}" aria-label="Edit ${escapeHtml(t.title)}">${icon("edit")}</button>
                <button type="button" class="row-action-btn del" data-del-tx="${escapeHtml(t.id)}" aria-label="Delete ${escapeHtml(t.title)}">${icon("trash")}</button>
              </div>
            </div>`;
        }).join("");
        bindTxRowActions(recentEl);
      }
    }
  }

  function buildDonutItems(list) {
    const map = {};
    list.filter((t) => t.type === "expense").forEach((t) => {
      map[t.category] = (map[t.category] || 0) + (Number(t.amount) || 0);
    });
    return Object.entries(map)
      .map(([cat, value]) => ({ label: cat, value, color: catMeta(cat).color }))
      .sort((a, b) => b.value - a.value);
  }

  function bindTxRowActions(container) {
    container.querySelectorAll("[data-edit-tx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tx = state.transactions.find((t) => t.id === btn.dataset.editTx);
        if (tx) openTxModal({ tx });
      });
    });
    container.querySelectorAll("[data-del-tx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const row = btn.closest("[data-tx-row]");
        deleteTransaction(btn.dataset.delTx, row);
      });
    });
  }

  /* ---------------- Recurring Bills ---------------- */
  function billStatus(bill) {
    if (bill.paid) return { label: "Paid", cls: "chip-emerald" };
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const parts = bill.dueDate.split("-").map(Number);
    const due = new Date(parts[0], parts[1] - 1, parts[2]);
    const diffDays = Math.round((due - today) / 86400000);
    if (diffDays < 0) return { label: `Overdue ${Math.abs(diffDays)}d`, cls: "chip-coral" };
    if (diffDays <= 5) return { label: diffDays === 0 ? "Due Today" : `Due in ${diffDays}d`, cls: "chip-amber" };
    return { label: `Due ${formatDatePretty(bill.dueDate)}`, cls: "chip-slate" };
  }

  function renderBillsInto(container) {
    if (!container) return;
    const unpaid = state.bills.filter((b) => !b.paid).reduce((s, b) => s + (Number(b.amount) || 0), 0);
    const sub = $("#billsSummarySub");
    if (sub) sub.textContent = `${state.bills.filter((b) => !b.paid).length} unpaid · ${fmt(unpaid)} remaining`;

    if (!state.bills.length) {
      container.innerHTML = `<div class="chart-empty">No recurring bills yet. Click <strong>Add Bill</strong> to track upcoming due dates.</div>`;
      return;
    }

    const sorted = [...state.bills].sort((a, b) => Number(a.paid) - Number(b.paid) || (a.dueDate || "").localeCompare(b.dueDate || ""));
    container.innerHTML = sorted.map((b) => {
      const m = catMeta(b.category);
      const st = billStatus(b);
      return `
        <div class="bill-row ${b.paid ? "is-paid" : ""}">
          <div class="bill-left">
            <div class="cat-dot-icon" style="background:${m.bg};color:${m.color}">${icon(m.icon)}</div>
            <div class="bill-info">
              <strong>${escapeHtml(b.name)}</strong>
              <span>${escapeHtml(b.category)} · ${escapeHtml(formatDatePretty(b.dueDate))}</span>
            </div>
          </div>
          <div class="bill-right">
            <span class="status-chip ${st.cls}">${escapeHtml(st.label)}</span>
            <span class="bill-amount tabular">${escapeHtml(fmt(b.amount))}</span>
            <button type="button" class="bill-toggle ${b.paid ? "paid" : ""}" data-toggle-bill="${escapeHtml(b.id)}" aria-label="Toggle ${escapeHtml(b.name)} paid status" aria-pressed="${b.paid}"></button>
            <button type="button" class="row-action-btn del" data-del-bill="${escapeHtml(b.id)}" aria-label="Delete ${escapeHtml(b.name)}">${icon("trash")}</button>
          </div>
        </div>`;
    }).join("");

    container.querySelectorAll("[data-toggle-bill]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const bill = state.bills.find((x) => x.id === btn.dataset.toggleBill);
        if (!bill) return;
        bill.paid = !bill.paid;
        saveState();
        renderAll();
        showToast(bill.paid ? "Bill Marked Paid" : "Bill Marked Unpaid", `${bill.name} · ${fmt(bill.amount)}`, bill.paid ? "success" : "warning");
      });
    });

    container.querySelectorAll("[data-del-bill]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.bills = state.bills.filter((x) => x.id !== btn.dataset.delBill);
        saveState();
        renderAll();
        showToast("Bill Removed", "Recurring reminder deleted.", "warning");
      });
    });
  }

  /* ---------------- Transactions View ---------------- */
  function populateTxCategoryFilter() {
    const sel = $("#txCategoryFilter");
    if (!sel) return;
    const prev = sel.value || "all";
    sel.innerHTML = `<option value="all">All Categories</option>` +
      Object.keys(CATEGORIES).map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
    sel.value = prev;
  }

  function getFilteredTransactions() {
    const q = ($("#txSearchInput")?.value || "").trim().toLowerCase();
    const type = $("#txTypeFilter")?.value || "all";
    const cat = $("#txCategoryFilter")?.value || "all";
    const range = $("#txRangeFilter")?.value || "all";
    const sort = $("#txSortFilter")?.value || "date-desc";
    const from = $("#txDateFrom")?.value || "";
    const to = $("#txDateTo")?.value || "";

    const now = new Date();
    const daysAgoIso = (days) => {
      const d = new Date(now);
      d.setDate(d.getDate() - days);
      return toISODate(d);
    };

    const list = state.transactions.filter((t) => {
      if (type !== "all" && t.type !== type) return false;
      if (cat !== "all" && t.category !== cat) return false;
      if (q) {
        const hay = `${t.title} ${t.category} ${t.method} ${t.note || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (range === "selected-month" && !(t.date || "").startsWith(monthKey(activeYear, activeMonth))) return false;
      if (range === "30d" && t.date < daysAgoIso(30)) return false;
      if (range === "90d" && t.date < daysAgoIso(90)) return false;
      if (range === "custom") {
        if (from && t.date < from) return false;
        if (to && t.date > to) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (sort === "date-asc") return (a.date || "").localeCompare(b.date || "");
      if (sort === "amount-desc") return b.amount - a.amount;
      if (sort === "amount-asc") return a.amount - b.amount;
      return (b.date || "").localeCompare(a.date || "");
    });
    return list;
  }

  function renderTransactionsView() {
    populateTxCategoryFilter();
    const list = getFilteredTransactions();
    const tbody = $("#txTableBody");
    const empty = $("#txEmptyState");
    const summary = $("#txSummaryBar");

    const inc = list.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const exp = list.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    summary.innerHTML = `
      <span>Showing <strong>${list.length}</strong> entries</span>
      <span>Inflow: <strong class="income-text tabular">+${escapeHtml(fmt(inc))}</strong></span>
      <span>Outflow: <strong class="expense-text tabular">-${escapeHtml(fmt(exp))}</strong></span>
      <span>Net: <strong class="tabular">${escapeHtml(fmt(inc - exp))}</strong></span>
    `;

    if (!list.length) {
      tbody.innerHTML = "";
      empty.classList.remove("hidden");
      return;
    }
    empty.classList.add("hidden");
    tbody.innerHTML = list.map((t) => {
      const m = catMeta(t.category);
      const sign = t.type === "income" ? "+" : "-";
      return `
        <tr data-tx-row="${escapeHtml(t.id)}">
          <td>
            <div class="tx-cell-main">
              <span class="tx-icon-circle" style="background:${m.bg};color:${m.color}">${icon(m.icon)}</span>
              <div>
                <strong>${escapeHtml(t.title)}</strong>
                ${t.note ? `<small>${escapeHtml(t.note)}</small>` : ""}
              </div>
            </div>
          </td>
          <td><span class="cat-pill" style="background:${m.bg};color:${m.color}">${escapeHtml(t.category)}</span></td>
          <td style="color:var(--text-secondary)">${escapeHtml(t.method)}</td>
          <td style="color:var(--text-muted);white-space:nowrap">${escapeHtml(formatDatePretty(t.date))}</td>
          <td class="text-right tabular ${t.type === "income" ? "income-text" : "expense-text"}" style="font-weight:700;white-space:nowrap">${sign}${escapeHtml(fmt(t.amount))}</td>
          <td class="text-right">
            <div class="row-actions">
              <button type="button" class="row-action-btn" data-edit-tx="${escapeHtml(t.id)}" aria-label="Edit">${icon("edit")}</button>
              <button type="button" class="row-action-btn del" data-del-tx="${escapeHtml(t.id)}" aria-label="Delete">${icon("trash")}</button>
            </div>
          </td>
        </tr>`;
    }).join("");
    bindTxRowActions(tbody);
  }

  /* ---------------- Budgets View ---------------- */
  function renderBudgetsView() {
    const strip = $("#budgetOverviewStrip");
    const grid = $("#budgetsGrid");
    const cats = [...new Set([...BUDGET_CATEGORY_ORDER, ...Object.keys(state.budgets)])];
    const totalLimit = cats.reduce((s, c) => s + (Number(state.budgets[c]) || 0), 0);
    const totalSpent = cats.reduce((s, c) => s + categorySpentInMonth(c, activeYear, activeMonth), 0);
    const remaining = totalLimit - totalSpent;

    strip.innerHTML = `
      <div class="strip-stat"><span>Total Monthly Budget</span><strong class="tabular">${escapeHtml(fmt(totalLimit))}</strong></div>
      <div class="strip-stat"><span>Total Spent (${escapeHtml(formatMonthShort(activeYear, activeMonth))})</span><strong class="tabular expense-text">${escapeHtml(fmt(totalSpent))}</strong></div>
      <div class="strip-stat"><span>Remaining Allowance</span><strong class="tabular ${remaining >= 0 ? "income-text" : "expense-text"}">${escapeHtml(fmt(remaining))}</strong></div>
    `;

    grid.innerHTML = cats.map((cat) => {
      const m = catMeta(cat);
      const limit = Number(state.budgets[cat]) || 0;
      const spent = categorySpentInMonth(cat, activeYear, activeMonth);
      const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
      const left = limit - spent;
      const stateCls = limit === 0 ? "" : pct > 100 ? "state-danger" : pct >= 80 ? "state-warning" : "";
      const fillCls = limit === 0 ? "progress-healthy" : pct > 100 ? "progress-danger" : pct >= 80 ? "progress-warning" : "progress-healthy";
      const chip = limit === 0
        ? `<span class="status-chip chip-slate">Set Limit</span>`
        : pct > 100
          ? `<span class="status-chip chip-coral">Over Budget</span>`
          : pct === 100
            ? `<span class="status-chip chip-amber">Limit Reached</span>`
            : pct >= 80
              ? `<span class="status-chip chip-amber">Near Limit (${pct}%)</span>`
              : `<span class="status-chip chip-emerald">On Track</span>`;

      return `
        <article class="budget-card glass-card ${stateCls}">
          <div class="budget-card-head">
            <div class="budget-card-title">
              <span class="budget-icon-lg" style="background:${m.bg};color:${m.color}">${icon(m.icon)}</span>
              <div>
                <h4>${escapeHtml(cat)}</h4>
                ${chip}
              </div>
            </div>
            <button type="button" class="icon-btn" data-edit-budget="${escapeHtml(cat)}" aria-label="Edit ${escapeHtml(cat)} budget">${icon("edit")}</button>
          </div>
          <div class="budget-amounts tabular">
            <strong>${escapeHtml(fmt(spent))}</strong>
            <span style="color:var(--text-muted)">of ${escapeHtml(fmt(limit))}</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill ${fillCls}" data-width="${Math.min(100, pct)}"></div>
          </div>
          <div class="budget-meta-foot tabular">
            <span>${limit === 0 ? "Click edit to set a monthly cap" : `${pct}% utilized`}</span>
            <span class="${limit > 0 && left < 0 ? "expense-text" : ""}">${limit === 0 ? "" : left >= 0 ? `${escapeHtml(fmt(left))} left` : `${escapeHtml(fmt(Math.abs(left)))} over`}</span>
          </div>
        </article>`;
    }).join("");

    requestAnimationFrame(() => {
      grid.querySelectorAll(".progress-fill").forEach((bar) => { bar.style.width = `${bar.dataset.width}%`; });
    });

    grid.querySelectorAll("[data-edit-budget]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cat = btn.dataset.editBudget;
        $("#budgetCategoryInput").value = cat;
        $("#budgetModalSub").textContent = `Set monthly limit for ${cat}`;
        $("#budgetLimitInput").value = state.budgets[cat] || 0;
        openModal("budgetModalBackdrop");
        setTimeout(() => $("#budgetLimitInput").focus(), 100);
      });
    });

    renderBillsInto($("#budgetsBillsList"));
  }

  /* ---------------- Goals View ---------------- */
  function renderGoalsCards(container, list, compact = false) {
    if (!container) return;
    if (!list.length) {
      container.innerHTML = `<div class="chart-empty" style="grid-column:1/-1">No savings goals yet. Create your first milestone to stay motivated.</div>`;
      return;
    }
    const r = 27;
    const c = 2 * Math.PI * r;
    container.innerHTML = list.map((g) => {
      const pct = g.target > 0 ? Math.min(100, Math.round((g.saved / g.target) * 100)) : 0;
      const offset = c - (pct / 100) * c;
      const left = Math.max(0, g.target - g.saved);
      const daysLeft = Math.max(0, Math.ceil((new Date(g.deadline) - new Date()) / 86400000));
      const monthsLeft = Math.max(1, Math.round(daysLeft / 30));
      const monthlyNeed = left > 0 ? left / monthsLeft : 0;
      const done = pct >= 100;

      return `
        <article class="goal-card">
          <div class="goal-top">
            <div class="goal-ring-wrap">
              <svg viewBox="0 0 66 66">
                <circle cx="33" cy="33" r="${r}" fill="none" stroke="var(--chart-track)" stroke-width="6.5" />
                <circle cx="33" cy="33" r="${r}" fill="none" stroke="${g.color || "#1F6E5C"}" stroke-width="6.5"
                  stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}" stroke-linecap="round"
                  style="transition:stroke-dashoffset 0.7s cubic-bezier(0.22,1,0.36,1)" />
              </svg>
              <span class="goal-ring-pct tabular">${pct}%</span>
            </div>
            <div class="goal-head-info">
              <h4>${escapeHtml(g.name)}</h4>
              <span>${done ? "Goal achieved!" : `Target ${escapeHtml(formatDatePretty(g.deadline))}`}</span>
            </div>
            ${!compact ? `
              <div class="row-actions">
                <button type="button" class="row-action-btn" data-edit-goal="${escapeHtml(g.id)}" aria-label="Edit goal">${icon("edit")}</button>
                <button type="button" class="row-action-btn del" data-del-goal="${escapeHtml(g.id)}" aria-label="Delete goal">${icon("trash")}</button>
              </div>` : ""}
          </div>
          <div class="goal-nums tabular">
            <strong>${escapeHtml(fmt(g.saved))}</strong>
            <span>of ${escapeHtml(fmt(g.target))}</span>
          </div>
          ${!compact ? `
            <div class="budget-meta-foot tabular">
              <span>${done ? "Completed" : `${daysLeft} days left`}</span>
              <span>${done ? "Well done" : `~${escapeHtml(fmt(monthlyNeed))}/mo needed`}</span>
            </div>` : ""}
          <div class="goal-actions">
            <button type="button" class="btn ${done ? "btn-secondary" : "btn-soft"} btn-sm" data-add-funds="${escapeHtml(g.id)}">
              <span class="btn-icon">${icon("plus")}</span><span>${done ? "Top Up" : "Add Funds"}</span>
            </button>
          </div>
        </article>`;
    }).join("");

    container.querySelectorAll("[data-add-funds]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const g = state.goals.find((x) => x.id === btn.dataset.addFunds);
        if (!g) return;
        $("#fundsGoalIdInput").value = g.id;
        $("#fundsGoalNameSub").textContent = `${g.name} · ${fmt(g.saved)} saved of ${fmt(g.target)}`;
        $("#fundsAmountInput").value = "";
        $("#fundsLogTxCheckbox").checked = false;
        const quick = state.currency === "INR" ? [1000, 2500, 5000, 10000] : [50, 100, 250, 500];
        $("#quickFundAmts").innerHTML = quick.map((amt) =>
          `<button type="button" class="quick-amt-btn tabular" data-qamt="${amt}">+${escapeHtml(fmt(amt))}</button>`
        ).join("");
        $("#quickFundAmts").querySelectorAll("[data-qamt]").forEach((qb) => {
          qb.addEventListener("click", () => { $("#fundsAmountInput").value = qb.dataset.qamt; });
        });
        openModal("fundsModalBackdrop");
        setTimeout(() => $("#fundsAmountInput").focus(), 100);
      });
    });

    container.querySelectorAll("[data-edit-goal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const g = state.goals.find((x) => x.id === btn.dataset.editGoal);
        if (!g) return;
        $("#goalModalTitle").textContent = "Edit Savings Goal";
        $("#goalIdInput").value = g.id;
        $("#goalNameInput").value = g.name;
        $("#goalTargetInput").value = g.target;
        $("#goalSavedInput").value = g.saved;
        $("#goalDeadlineInput").value = g.deadline;
        $("#goalColorInput").value = g.color || "#1F6E5C";
        openModal("goalModalBackdrop");
      });
    });

    container.querySelectorAll("[data-del-goal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const g = state.goals.find((x) => x.id === btn.dataset.delGoal);
        if (!g) return;
        openConfirm("Delete Goal?", `Remove "${g.name}" from your savings goals?`, () => {
          state.goals = state.goals.filter((x) => x.id !== g.id);
          saveState();
          renderAll();
          showToast("Goal Deleted", `${g.name} removed.`, "warning");
        }, "Delete");
      });
    });
  }

  function renderGoalsView() {
    const totalTarget = state.goals.reduce((s, g) => s + (Number(g.target) || 0), 0);
    const totalSaved = state.goals.reduce((s, g) => s + (Number(g.saved) || 0), 0);
    const pct = totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0;
    $("#goalsSummaryStrip").innerHTML = `
      <div class="strip-stat"><span>Total Saved Across Goals</span><strong class="tabular income-text">${escapeHtml(fmt(totalSaved))}</strong></div>
      <div class="strip-stat"><span>Combined Target</span><strong class="tabular">${escapeHtml(fmt(totalTarget))}</strong></div>
      <div class="strip-stat"><span>Overall Completion</span><strong class="tabular">${pct}%</strong></div>
    `;
    renderGoalsCards($("#goalsGrid"), state.goals, false);
  }

  /* ---------------- Analytics & Financial Calculator ---------------- */
  function renderAnalyticsView() {
    const cur = monthTotals(activeYear, activeMonth);
    const prevDate = new Date(activeYear, activeMonth - 1, 1);
    const prev = monthTotals(prevDate.getFullYear(), prevDate.getMonth());
    const donutItems = buildDonutItems(cur.list);
    const topCat = donutItems[0];
    const savRate = cur.income > 0 ? Math.round((cur.savings / cur.income) * 100) : 0;
    const momDiff = prev.expense > 0 ? Math.round(((cur.expense - prev.expense) / prev.expense) * 100) : 0;
    const biggest = [...cur.list].filter((t) => t.type === "expense").sort((a, b) => b.amount - a.amount)[0];

    $("#insightsGrid").innerHTML = `
      <article class="insight-card glass-card">
        <div class="insight-top"><span>Top Spending Category</span><span class="status-chip chip-slate">${topCat ? Math.round((topCat.value / Math.max(1, cur.expense)) * 100) : 0}%</span></div>
        <div class="insight-val">${topCat ? escapeHtml(topCat.label) : "—"}</div>
        <div class="insight-desc tabular">${topCat ? `${escapeHtml(fmt(topCat.value))} spent this month` : "No expenses recorded yet"}</div>
      </article>
      <article class="insight-card glass-card">
        <div class="insight-top"><span>Savings Rate</span><span class="status-chip ${savRate >= 20 ? "chip-emerald" : "chip-amber"}">${savRate >= 20 ? "Strong" : "Build"}</span></div>
        <div class="insight-val tabular ${savRate >= 20 ? "income-text" : ""}">${savRate}%</div>
        <div class="insight-desc">Aim for 20%+ of monthly income saved consistently.</div>
      </article>
      <article class="insight-card glass-card">
        <div class="insight-top"><span>Month-over-Month Spend</span><span class="status-chip ${momDiff <= 0 ? "chip-emerald" : "chip-coral"}">${momDiff > 0 ? "+" : ""}${momDiff}%</span></div>
        <div class="insight-val tabular">${escapeHtml(fmt(Math.abs(cur.expense - prev.expense)))}</div>
        <div class="insight-desc">${momDiff <= 0 ? "Lower" : "Higher"} than ${escapeHtml(formatMonthShort(prevDate.getFullYear(), prevDate.getMonth()))} (${escapeHtml(fmt(prev.expense))})</div>
      </article>
      <article class="insight-card glass-card">
        <div class="insight-top"><span>Largest Expense</span><span class="status-chip chip-slate">${biggest ? escapeHtml(biggest.category) : "None"}</span></div>
        <div class="insight-val tabular">${biggest ? escapeHtml(fmt(biggest.amount)) : fmt(0)}</div>
        <div class="insight-desc">${biggest ? escapeHtml(biggest.title) : "Add entries to surface insights"}</div>
      </article>
    `;

    Charts.renderTrendChart($("#analyticsTrendChart"), buildSixMonthSeries(), analyticsChartMode, state.currency);
    Charts.renderDonutChart($("#analyticsDonutChart"), donutItems, state.currency);
    $("#analyticsDonutSub").textContent = `${formatMonthTitle(activeYear, activeMonth)} · ${donutItems.length} categories`;
    renderCalculator();
  }

  function renderCalculator() {
    const body = $("#calcBody");
    if (!body) return;
    if (calcTab === "sip") {
      const defAmt = state.currency === "INR" ? 10000 : 300;
      const maxAmt = state.currency === "INR" ? 100000 : 3000;
      const stepAmt = state.currency === "INR" ? 1000 : 25;
      body.innerHTML = `
        <div class="calc-inputs">
          <div class="calc-field">
            <label><span>Monthly Investment</span><strong class="tabular" id="sipAmtLbl">${escapeHtml(fmt(defAmt))}</strong></label>
            <input type="range" id="sipAmt" min="${stepAmt}" max="${maxAmt}" step="${stepAmt}" value="${defAmt}" />
          </div>
          <div class="calc-field">
            <label><span>Expected Annual Return</span><strong class="tabular" id="sipRateLbl">12%</strong></label>
            <input type="range" id="sipRate" min="4" max="20" step="0.5" value="12" />
          </div>
          <div class="calc-field">
            <label><span>Time Horizon</span><strong class="tabular" id="sipYearsLbl">10 years</strong></label>
            <input type="range" id="sipYears" min="1" max="30" step="1" value="10" />
          </div>
        </div>
        <div class="calc-result-card">
          <span class="calc-total-label">Estimated Future Value</span>
          <div class="calc-total-val tabular" id="sipTotalOut"></div>
          <div class="calc-bar"><div class="calc-bar-invested" id="sipBarInv"></div><div class="calc-bar-gains" id="sipBarGain"></div></div>
          <div class="calc-breakdown tabular">
            <div><span style="color:var(--text-muted)">Total Invested</span><strong id="sipInvOut"></strong></div>
            <div><span style="color:var(--emerald)">Estimated Returns</span><strong class="income-text" id="sipGainOut"></strong></div>
          </div>
        </div>`;
      const update = () => {
        const p = Number($("#sipAmt").value);
        const r = Number($("#sipRate").value) / 100 / 12;
        const n = Number($("#sipYears").value) * 12;
        const fv = r > 0 ? p * ((Math.pow(1 + r, n) - 1) / r) * (1 + r) : p * n;
        const inv = p * n;
        const gains = Math.max(0, fv - inv);
        $("#sipAmtLbl").textContent = fmt(p);
        $("#sipRateLbl").textContent = `${$("#sipRate").value}%`;
        $("#sipYearsLbl").textContent = `${$("#sipYears").value} years`;
        $("#sipTotalOut").textContent = fmt(fv);
        $("#sipInvOut").textContent = fmt(inv);
        $("#sipGainOut").textContent = fmt(gains);
        $("#sipBarInv").style.width = `${(inv / Math.max(1, fv)) * 100}%`;
        $("#sipBarGain").style.width = `${(gains / Math.max(1, fv)) * 100}%`;
      };
      ["#sipAmt", "#sipRate", "#sipYears"].forEach((s) => $(s).addEventListener("input", update));
      update();
    } else if (calcTab === "savings") {
      const defTarget = state.currency === "INR" ? 250000 : 5000;
      const defSaved = state.currency === "INR" ? 50000 : 1000;
      body.innerHTML = `
        <div class="calc-inputs">
          <div class="calc-field">
            <label><span>Goal Target Amount</span></label>
            <input type="number" class="form-input tabular" id="savTarget" value="${defTarget}" min="1" />
          </div>
          <div class="calc-field">
            <label><span>Current Savings</span></label>
            <input type="number" class="form-input tabular" id="savCurrent" value="${defSaved}" min="0" />
          </div>
          <div class="calc-field">
            <label><span>Months to Reach Goal</span><strong class="tabular" id="savMonthsLbl">12 months</strong></label>
            <input type="range" id="savMonths" min="1" max="60" value="12" />
          </div>
        </div>
        <div class="calc-result-card">
          <span class="calc-total-label">Required Monthly Saving</span>
          <div class="calc-total-val tabular" id="savMonthlyOut"></div>
          <div class="calc-breakdown tabular">
            <div><span style="color:var(--text-muted)">Remaining Gap</span><strong id="savGapOut"></strong></div>
            <div><span style="color:var(--text-muted)">Daily Equivalent</span><strong id="savDailyOut"></strong></div>
          </div>
        </div>`;
      const update = () => {
        const t = Number($("#savTarget").value) || 0;
        const c = Number($("#savCurrent").value) || 0;
        const m = Number($("#savMonths").value) || 1;
        const gap = Math.max(0, t - c);
        const monthly = gap / m;
        $("#savMonthsLbl").textContent = `${m} months`;
        $("#savMonthlyOut").textContent = `${fmt(monthly)}/mo`;
        $("#savGapOut").textContent = fmt(gap);
        $("#savDailyOut").textContent = `${fmt(monthly / 30)}/day`;
      };
      ["#savTarget", "#savCurrent", "#savMonths"].forEach((s) => $(s).addEventListener("input", update));
      update();
    } else {
      const monthlyExp = Math.round(monthTotals(activeYear, activeMonth).expense || (state.currency === "INR" ? 40000 : 1800));
      const emGoal = state.goals.find((g) => g.name.toLowerCase().includes("emergency"));
      const existing = emGoal ? Number(emGoal.saved) : 0;
      body.innerHTML = `
        <div class="calc-inputs">
          <div class="calc-field">
            <label><span>Monthly Essential Expenses</span></label>
            <input type="number" class="form-input tabular" id="emExp" value="${monthlyExp}" min="1" />
          </div>
          <div class="calc-field">
            <label><span>Safety Cushion Coverage</span><strong class="tabular" id="emMonthsLbl">6 months</strong></label>
            <input type="range" id="emMonths" min="3" max="12" step="1" value="6" />
          </div>
          <div class="calc-field">
            <label><span>Already Set Aside</span></label>
            <input type="number" class="form-input tabular" id="emSaved" value="${existing}" min="0" />
          </div>
        </div>
        <div class="calc-result-card">
          <span class="calc-total-label">Recommended Emergency Fund</span>
          <div class="calc-total-val tabular" id="emTargetOut"></div>
          <div class="calc-bar"><div class="calc-bar-gains" id="emBarFill"></div></div>
          <div class="calc-breakdown tabular">
            <div><span style="color:var(--emerald)">Covered</span><strong id="emPctOut"></strong></div>
            <div><span style="color:var(--text-muted)">Remaining Needed</span><strong id="emGapOut"></strong></div>
          </div>
        </div>`;
      const update = () => {
        const exp = Number($("#emExp").value) || 0;
        const m = Number($("#emMonths").value) || 6;
        const s = Number($("#emSaved").value) || 0;
        const target = exp * m;
        const gap = Math.max(0, target - s);
        const pct = target > 0 ? Math.min(100, Math.round((s / target) * 100)) : 0;
        $("#emMonthsLbl").textContent = `${m} months`;
        $("#emTargetOut").textContent = fmt(target);
        $("#emPctOut").textContent = `${pct}%`;
        $("#emGapOut").textContent = gap > 0 ? fmt(gap) : "Fully funded!";
        $("#emBarFill").style.width = `${pct}%`;
      };
      ["#emExp", "#emMonths", "#emSaved"].forEach((s) => $(s).addEventListener("input", update));
      update();
    }
  }

  /* ---------------- Settings View ---------------- */
  function renderSettingsView() {
    const list = $("#presetManageList");
    if (list) {
      list.innerHTML = state.presets.map((p) => `
        <span class="preset-manage-chip">
          ${escapeHtml(p.title)} · ${escapeHtml(fmt(p.amount))}
          <button type="button" data-rm-preset="${escapeHtml(p.id)}" aria-label="Remove ${escapeHtml(p.title)}">&times;</button>
        </span>
      `).join("");
      list.querySelectorAll("[data-rm-preset]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.presets = state.presets.filter((x) => x.id !== btn.dataset.rmPreset);
          saveState();
          renderSettingsView();
          if (currentView === "dashboard") renderDashboard();
        });
      });
    }
    const sel = $("#presetCategoryInput");
    if (sel) {
      sel.innerHTML = Object.entries(CATEGORIES)
        .filter(([, m]) => m.type === "expense")
        .map(([k]) => `<option value="${escapeHtml(k)}">${escapeHtml(k)}</option>`).join("");
    }
  }

  /* ---------------- Export CSV & Print Report ---------------- */
  function exportCsv() {
    const header = ["Date", "Title", "Type", "Category", "Payment Method", "Amount", "Currency", "Note"];
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = [...state.transactions]
      .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
      .map((t) => [t.date, t.title, t.type, t.category, t.method, t.amount, state.currency, t.note || ""].map(esc).join(","));
    const csv = [header.join(","), ...rows].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `finflow-transactions-${monthKey(activeYear, activeMonth)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("CSV Exported", `${state.transactions.length} transactions downloaded.`, "success");
  }

  function printMonthlyReport() {
    const totals = monthTotals(activeYear, activeMonth);
    const mTitle = formatMonthTitle(activeYear, activeMonth);
    const sorted = [...totals.list].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    $("#printReport").innerHTML = `
      <div class="pr-head">
        <div>
          <h1>FinFlow Monthly Financial Summary</h1>
          <div>${escapeHtml(mTitle)} · Currency: ${escapeHtml(state.currency)}</div>
        </div>
        <div>Generated ${escapeHtml(new Date().toLocaleDateString())}</div>
      </div>
      <div class="pr-kpis">
        <div class="pr-kpi"><span>Monthly Income</span><strong style="color:#059669">${escapeHtml(fmt(totals.income))}</strong></div>
        <div class="pr-kpi"><span>Total Expenses</span><strong style="color:#DC2626">${escapeHtml(fmt(totals.expense))}</strong></div>
        <div class="pr-kpi"><span>Net Savings</span><strong>${escapeHtml(fmt(totals.savings))}</strong></div>
      </div>
      <table class="pr-table">
        <thead><tr><th>Date</th><th>Title</th><th>Category</th><th>Method</th><th class="pr-right">Amount</th></tr></thead>
        <tbody>
          ${sorted.map((t) => `<tr>
            <td>${escapeHtml(formatDatePretty(t.date))}</td>
            <td>${escapeHtml(t.title)}</td>
            <td>${escapeHtml(t.category)}</td>
            <td>${escapeHtml(t.method)}</td>
            <td class="pr-right">${t.type === "income" ? "+" : "-"}${escapeHtml(fmt(t.amount))}</td>
          </tr>`).join("") || `<tr><td colspan="5">No transactions recorded this month.</td></tr>`}
        </tbody>
      </table>
      <div class="pr-foot">FinFlow Personal Financial Planning · Private &amp; stored locally in your browser.</div>
    `;
    window.print();
  }

  function exportJsonBackup() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `finflow-backup-${toISODate(new Date())}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Backup Saved", "Full FinFlow JSON backup downloaded.", "success");
  }

  /* ---------------- Master Render ---------------- */
  function renderAll() {
    $("#activeMonthLabel").textContent = formatMonthTitle(activeYear, activeMonth);
    renderNavCounts();
    if (currentView === "dashboard") renderDashboard();
    else if (currentView === "transactions") renderTransactionsView();
    else if (currentView === "budgets") renderBudgetsView();
    else if (currentView === "goals") renderGoalsView();
    else if (currentView === "analytics") renderAnalyticsView();
    else if (currentView === "settings") renderSettingsView();
  }

  /* ---------------- Event Wiring ---------------- */
  function initEvents() {
    hydrateIcons(document);
    applyTheme();
    populateCurrencySelectors();

    // Rotate quote
    const qEl = $("#footerQuote");
    if (qEl) qEl.textContent = QUOTES[new Date().getDate() % QUOTES.length];

    // Nav links
    $$("[data-nav]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        switchView(el.dataset.nav);
      });
    });

    // Month switcher
    $("#prevMonthBtn").addEventListener("click", () => {
      const d = new Date(activeYear, activeMonth - 1, 1);
      activeYear = d.getFullYear(); activeMonth = d.getMonth();
      renderAll();
    });
    $("#nextMonthBtn").addEventListener("click", () => {
      const d = new Date(activeYear, activeMonth + 1, 1);
      activeYear = d.getFullYear(); activeMonth = d.getMonth();
      renderAll();
    });

    // Theme toggles
    $("#sidebarThemeBtn").addEventListener("click", toggleTheme);
    $("#mobileThemeBtn").addEventListener("click", toggleTheme);
    $("#settingsThemeToggle").addEventListener("click", toggleTheme);

    // Currency selectors
    $("#sidebarCurrency").addEventListener("change", (e) => changeCurrency(e.target.value));
    $("#settingsCurrencySelect").addEventListener("change", (e) => changeCurrency(e.target.value));
    $("#convertFxCheckbox").addEventListener("change", (e) => {
      state.convertFx = e.target.checked;
      saveState();
    });

    // Add Transaction buttons
    ["#sidebarAddBtn", "#topbarAddBtn", "#mobileFabAdd", "#txAddBtn", "#emptyAddTxBtn"].forEach((s) => {
      $(s)?.addEventListener("click", () => openTxModal({ type: "expense" }));
    });
    $("#heroAddExpenseBtn").addEventListener("click", () => openTxModal({ type: "expense" }));
    $("#budgetsAddExpenseBtn").addEventListener("click", () => openTxModal({ type: "expense" }));
    $("#openIncomeQuickBtn").addEventListener("click", () => openTxModal({ type: "income" }));
    $("#heroViewAnalyticsBtn").addEventListener("click", () => switchView("analytics"));

    // Transaction form
    $$("#txForm .type-btn").forEach((b) => b.addEventListener("click", () => setModalTxType(b.dataset.txType)));
    $("#txForm").addEventListener("submit", handleTxSubmit);

    // Close modals
    $$("[data-close-modal]").forEach((btn) => btn.addEventListener("click", () => closeModal(btn.dataset.closeModal)));
    $$(".modal-backdrop").forEach((bd) => {
      bd.addEventListener("click", (e) => { if (e.target === bd) closeModal(bd.id); });
    });

    // Confirm modal
    $("#confirmActionBtn").addEventListener("click", () => {
      const fn = confirmCallback;
      confirmCallback = null;
      closeModal("confirmModalBackdrop");
      if (fn) fn();
    });

    // Chart mode toggles
    $$("[data-dash-chart]").forEach((btn) => {
      btn.addEventListener("click", () => {
        dashChartMode = btn.dataset.dashChart;
        $$("[data-dash-chart]").forEach((b) => {
          b.classList.toggle("active", b === btn);
          b.setAttribute("aria-selected", String(b === btn));
        });
        Charts.renderTrendChart($("#dashTrendChart"), buildSixMonthSeries(), dashChartMode, state.currency);
      });
    });
    $$("[data-analytics-chart]").forEach((btn) => {
      btn.addEventListener("click", () => {
        analyticsChartMode = btn.dataset.analyticsChart;
        $$("[data-analytics-chart]").forEach((b) => {
          b.classList.toggle("active", b === btn);
          b.setAttribute("aria-selected", String(b === btn));
        });
        Charts.renderTrendChart($("#analyticsTrendChart"), buildSixMonthSeries(), analyticsChartMode, state.currency);
      });
    });

    // Calculator tabs
    $$("[data-calc-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        calcTab = btn.dataset.calcTab;
        $$("[data-calc-tab]").forEach((b) => {
          b.classList.toggle("active", b === btn);
          b.setAttribute("aria-selected", String(b === btn));
        });
        renderCalculator();
      });
    });

    // Transaction filters
    ["#txSearchInput", "#txTypeFilter", "#txCategoryFilter", "#txRangeFilter", "#txSortFilter", "#txDateFrom", "#txDateTo"].forEach((s) => {
      $(s)?.addEventListener("input", () => {
        $("#customDateRow").classList.toggle("hidden", $("#txRangeFilter").value !== "custom");
        renderTransactionsView();
      });
    });
    $("#clearFiltersBtn").addEventListener("click", () => {
      $("#txSearchInput").value = "";
      $("#txTypeFilter").value = "all";
      $("#txCategoryFilter").value = "all";
      $("#txRangeFilter").value = "all";
      $("#txSortFilter").value = "date-desc";
      $("#txDateFrom").value = "";
      $("#txDateTo").value = "";
      $("#customDateRow").classList.add("hidden");
      renderTransactionsView();
    });

    // Budget limit form
    $("#budgetForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const cat = $("#budgetCategoryInput").value;
      const limit = parseFloat($("#budgetLimitInput").value);
      if (!cat || !Number.isFinite(limit) || limit < 0) return;
      state.budgets[cat] = limit;
      saveState();
      closeModal("budgetModalBackdrop");
      renderAll();
      showToast("Budget Updated", `${cat} monthly limit set to ${fmt(limit)}.`, "success");
    });

    // Goals form
    $("#newGoalBtn").addEventListener("click", () => {
      $("#goalModalTitle").textContent = "New Savings Goal";
      $("#goalIdInput").value = "";
      $("#goalNameInput").value = "";
      $("#goalTargetInput").value = "";
      $("#goalSavedInput").value = "0";
      $("#goalDeadlineInput").value = makeFutureDate(180);
      openModal("goalModalBackdrop");
      setTimeout(() => $("#goalNameInput").focus(), 100);
    });
    $("#goalForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const id = $("#goalIdInput").value;
      const name = $("#goalNameInput").value.trim();
      const target = parseFloat($("#goalTargetInput").value);
      const saved = parseFloat($("#goalSavedInput").value) || 0;
      const deadline = $("#goalDeadlineInput").value;
      const color = $("#goalColorInput").value;
      if (!name || !Number.isFinite(target) || target <= 0) return;
      if (id) {
        const g = state.goals.find((x) => x.id === id);
        if (g) Object.assign(g, { name, target, saved, deadline, color });
        showToast("Goal Updated", `${name} saved.`, "success");
      } else {
        state.goals.push({ id: `goal-${Date.now()}`, name, target, saved, deadline, color, icon: "target" });
        showToast("Goal Created", `${name} target set to ${fmt(target)}.`, "success");
      }
      saveState();
      closeModal("goalModalBackdrop");
      renderAll();
    });

    // Add Funds form
    $("#fundsForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const g = state.goals.find((x) => x.id === $("#fundsGoalIdInput").value);
      const amt = parseFloat($("#fundsAmountInput").value);
      if (!g || !Number.isFinite(amt) || amt <= 0) return;
      const prevPct = g.target > 0 ? (g.saved / g.target) * 100 : 0;
      g.saved = Number(g.saved) + amt;
      if ($("#fundsLogTxCheckbox").checked) {
        state.transactions.unshift({
          id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          title: `Saved for ${g.name}`,
          amount: amt,
          type: "expense",
          category: "Savings",
          date: toISODate(new Date()),
          method: "Bank Transfer",
          note: "Goal contribution"
        });
      }
      saveState();
      closeModal("fundsModalBackdrop");
      renderAll();
      const newPct = g.target > 0 ? (g.saved / g.target) * 100 : 0;
      showToast(
        newPct >= 100 && prevPct < 100 ? "Goal Achieved!" : "Funds Added",
        `+${fmt(amt)} added to ${g.name}.`,
        "success"
      );
    });

    // Add Bill modal
    const openBillModal = () => {
      $("#billNameInput").value = "";
      $("#billAmountInput").value = "";
      $("#billDueInput").value = makeFutureDate(7);
      $("#billCategoryInput").innerHTML = Object.entries(CATEGORIES)
        .filter(([, m]) => m.type === "expense")
        .map(([k]) => `<option value="${escapeHtml(k)}">${escapeHtml(k)}</option>`).join("");
      openModal("billModalBackdrop");
      setTimeout(() => $("#billNameInput").focus(), 100);
    };
    $("#addBillBtn").addEventListener("click", openBillModal);
    $("#budgetsAddBillBtn").addEventListener("click", openBillModal);
    $("#billForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("#billNameInput").value.trim();
      const amount = parseFloat($("#billAmountInput").value);
      const dueDate = $("#billDueInput").value;
      const category = $("#billCategoryInput").value;
      if (!name || !Number.isFinite(amount) || amount <= 0) return;
      state.bills.push({ id: `bill-${Date.now()}`, name, amount, dueDate, category, paid: false });
      saveState();
      closeModal("billModalBackdrop");
      renderAll();
      showToast("Bill Added", `${name} due ${formatDatePretty(dueDate)}.`, "success");
    });

    // Add preset template
    $("#addPresetForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const title = $("#presetTitleInput").value.trim();
      const amount = parseFloat($("#presetAmountInput").value);
      const category = $("#presetCategoryInput").value;
      if (!title || !Number.isFinite(amount) || amount <= 0) return;
      state.presets.push({ id: `pre-${Date.now()}`, title, amount, category, method: "UPI", icon: catMeta(category).icon });
      $("#presetTitleInput").value = "";
      $("#presetAmountInput").value = "";
      saveState();
      renderSettingsView();
      showToast("Preset Added", `${title} · ${fmt(amount)} ready for quick logging.`, "success");
    });

    // Exports & Prints
    ["#dashExportCsvBtn", "#txExportCsvBtn", "#settingsExportCsvBtn"].forEach((s) => $(s)?.addEventListener("click", exportCsv));
    ["#printReportTopBtn", "#txPrintBtn", "#analyticsPrintBtn", "#settingsPrintBtn"].forEach((s) => $(s)?.addEventListener("click", printMonthlyReport));
    $("#settingsExportJsonBtn").addEventListener("click", exportJsonBackup);

    // Import JSON backup
    $("#settingsImportJsonInput").addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (!Array.isArray(parsed.transactions)) throw new Error("Invalid backup");
          state = { ...buildSeedState(), ...parsed };
          saveState();
          applyTheme();
          populateCurrencySelectors();
          renderAll();
          showToast("Backup Restored", `${state.transactions.length} transactions imported.`, "success");
        } catch {
          showToast("Import Failed", "Please choose a valid FinFlow JSON backup file.", "danger");
        }
        e.target.value = "";
      };
      reader.readAsText(file);
    });

    // Sample data / Clear all
    $("#loadSampleBtn").addEventListener("click", () => {
      openConfirm("Reload Sample Data?", "This replaces current data with FinFlow's 6-month demo ledger.", () => {
        const theme = state.theme;
        state = buildSeedState();
        state.theme = theme;
        saveState();
        populateCurrencySelectors();
        renderAll();
        showToast("Sample Data Loaded", "Fresh 6-month demo dataset restored.", "success");
      }, "Reload Demo");
    });
    $("#clearAllDataBtn").addEventListener("click", () => {
      openConfirm("Reset Everything to Zero?", "All transactions, budgets, goals, and bills will be reset to zero so you can start fresh.", () => {
        const theme = state.theme;
        const currency = state.currency;
        state = buildEmptyState();
        state.theme = theme;
        state.currency = currency;
        saveState();
        renderAll();
        showToast("Reset to Zero Balance", "Clean slate ready — start entering your own records.", "warning");
      }, "Reset to Zero");
    });

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        $$(".modal-backdrop.open").forEach((m) => closeModal(m.id));
      } else if ((e.key === "n" || e.key === "N") && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
        if (!$(".modal-backdrop.open")) openTxModal({ type: "expense" });
      }
    });

    // Initial route from hash
    const hash = (location.hash || "").replace("#", "");
    switchView(VIEW_META[hash] ? hash : "dashboard");
  }

  document.addEventListener("DOMContentLoaded", initEvents);
})();
