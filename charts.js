/* ==========================================================================
   FinFlow — Pure Interactive SVG Charts Engine
   Zero external dependencies, crisp Retina rendering, live hover tooltips
   ========================================================================== */

window.FinFlowCharts = (function () {
  const { formatCurrency, formatShortNumber, escapeHtml } = window.FinFlowData;

  function getTooltipEl() {
    return document.getElementById("chartTooltip");
  }

  function showTooltip(event, html) {
    const tip = getTooltipEl();
    if (!tip) return;
    tip.innerHTML = html;
    tip.classList.add("visible");
    positionTooltip(event);
  }

  function positionTooltip(event) {
    const tip = getTooltipEl();
    if (!tip || !tip.classList.contains("visible")) return;
    const pad = 14;
    const rect = tip.getBoundingClientRect();
    let x = event.clientX + 16;
    let y = event.clientY - rect.height - 12;
    if (x + rect.width + pad > window.innerWidth) x = event.clientX - rect.width - 16;
    if (y < pad) y = event.clientY + 18;
    tip.style.left = `${Math.max(pad, x)}px`;
    tip.style.top = `${Math.max(pad, y)}px`;
  }

  function hideTooltip() {
    const tip = getTooltipEl();
    if (tip) tip.classList.remove("visible");
  }

  function renderSparkline(container, values, color = "#10B981") {
    if (!container) return;
    if (!values || values.length < 2 || values.every((v) => !v)) {
      container.innerHTML = `<div style="height:28px;display:flex;align-items:center;font-size:0.74rem;color:var(--text-muted);border-top:1px dashed var(--border);margin-top:4px;padding-top:8px;">Your 6-month trend will appear here as you log entries.</div>`;
      return;
    }
    const w = 240;
    const h = 44;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = max - min || 1;
    const pts = values.map((v, i) => {
      const x = (i / (values.length - 1)) * (w - 8) + 4;
      const y = h - 6 - ((v - min) / range) * (h - 14);
      return [x, y];
    });
    const lineD = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
    const areaD = `${lineD} L${pts[pts.length - 1][0].toFixed(1)},${h} L${pts[0][0].toFixed(1)},${h} Z`;
    const gradId = `spark-${Math.random().toString(36).slice(2, 7)}`;
    container.innerHTML = `
      <svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" style="width:100%;height:44px;display:block;overflow:visible;">
        <defs>
          <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${color}" stop-opacity="0.28" />
            <stop offset="100%" stop-color="${color}" stop-opacity="0.0" />
          </linearGradient>
        </defs>
        <path d="${areaD}" fill="url(#${gradId})" />
        <path d="${lineD}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" class="draw-path" />
        <circle cx="${pts[pts.length - 1][0].toFixed(1)}" cy="${pts[pts.length - 1][1].toFixed(1)}" r="3.6" fill="${color}" stroke="var(--bg-card)" stroke-width="2" />
      </svg>`;
  }

  function renderTrendChart(container, series, mode, currency) {
    if (!container) return;
    const hasData = series && series.some((s) => s.income > 0 || s.expense > 0);
    if (!hasData) {
      container.innerHTML = `<div class="chart-empty">No transactions recorded yet. Add your first income or expense to visualize monthly cash flow trends.</div>`;
      return;
    }

    const w = 620;
    const h = 270;
    const padL = 62;
    const padR = 18;
    const padT = 18;
    const padB = 34;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const allVals = series.flatMap((s) => [s.income, s.expense, Math.max(0, s.savings)]);
    const rawMax = Math.max(...allVals, 100);
    const niceMax = Math.ceil(rawMax / Math.pow(10, Math.floor(Math.log10(rawMax)))) * Math.pow(10, Math.floor(Math.log10(rawMax)));
    const maxVal = niceMax * 1.08;
    const ticks = 4;

    const yFor = (val) => padT + plotH - (Math.max(0, val) / maxVal) * plotH;

    let gridSvg = "";
    for (let i = 0; i <= ticks; i++) {
      const val = (maxVal / ticks) * i;
      const y = yFor(val);
      gridSvg += `
        <line x1="${padL}" y1="${y.toFixed(1)}" x2="${w - padR}" y2="${y.toFixed(1)}" stroke="var(--chart-grid)" stroke-dasharray="${i === 0 ? "none" : "4 4"}" stroke-width="1" />
        <text x="${padL - 10}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="var(--text-muted)" font-size="11" font-weight="500" class="tabular">${escapeHtml(formatShortNumber(val, currency))}</text>`;
    }

    const stepW = plotW / series.length;
    let labelsSvg = "";
    let bodySvg = "";
    let hitSvg = "";

    if (mode === "bar") {
      const barW = Math.min(20, stepW * 0.28);
      const gap = 5;
      series.forEach((s, i) => {
        const cx = padL + stepW * i + stepW / 2;
        const incH = Math.max(2, (s.income / maxVal) * plotH);
        const expH = Math.max(2, (s.expense / maxVal) * plotH);
        const incY = padT + plotH - incH;
        const expY = padT + plotH - expH;
        const savY = yFor(Math.max(0, s.savings));

        bodySvg += `
          <g class="bar-group" data-idx="${i}">
            <rect x="${(cx - barW - gap / 2).toFixed(1)}" y="${incY.toFixed(1)}" width="${barW.toFixed(1)}" height="${incH.toFixed(1)}" rx="6" fill="url(#incBarGrad)" class="anim-bar" style="animation-delay:${i * 55}ms" />
            <rect x="${(cx + gap / 2).toFixed(1)}" y="${expY.toFixed(1)}" width="${barW.toFixed(1)}" height="${expH.toFixed(1)}" rx="6" fill="url(#expBarGrad)" class="anim-bar" style="animation-delay:${i * 55 + 40}ms" />
            <circle cx="${cx.toFixed(1)}" cy="${savY.toFixed(1)}" r="3.2" fill="#1F6E5C" stroke="var(--surface-solid)" stroke-width="1.6" />
          </g>`;

        labelsSvg += `<text x="${cx.toFixed(1)}" y="${h - 10}" text-anchor="middle" fill="${s.isActive ? "var(--brand)" : "var(--text-muted)"}" font-size="11.5" font-weight="${s.isActive ? "700" : "500"}">${escapeHtml(s.label)}</text>`;
        hitSvg += `<rect x="${(padL + stepW * i).toFixed(1)}" y="${padT}" width="${stepW.toFixed(1)}" height="${plotH}" fill="transparent" class="chart-hit" data-idx="${i}" />`;
      });

      const linePts = series.map((s, i) => `${(padL + stepW * i + stepW / 2).toFixed(1)},${yFor(Math.max(0, s.savings)).toFixed(1)}`).join(" ");
      bodySvg += `<polyline points="${linePts}" fill="none" stroke="#1F6E5C" stroke-width="2" stroke-dasharray="3 3" opacity="0.7" pointer-events="none" />`;
    } else {
      const makeSmoothPath = (vals) => {
        const pts = vals.map((v, i) => [padL + stepW * i + stepW / 2, yFor(Math.max(0, v))]);
        if (pts.length === 1) return { d: `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`, pts };
        let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
        for (let i = 0; i < pts.length - 1; i++) {
          const p0 = pts[i];
          const p1 = pts[i + 1];
          const cpx = (p0[0] + p1[0]) / 2;
          d += ` C${cpx.toFixed(1)},${p0[1].toFixed(1)} ${cpx.toFixed(1)},${p1[1].toFixed(1)} ${p1[0].toFixed(1)},${p1[1].toFixed(1)}`;
        }
        return { d, pts };
      };

      const inc = makeSmoothPath(series.map((s) => s.income));
      const exp = makeSmoothPath(series.map((s) => s.expense));
      const sav = makeSmoothPath(series.map((s) => s.savings));

      const firstX = inc.pts[0][0].toFixed(1);
      const lastX = inc.pts[inc.pts.length - 1][0].toFixed(1);
      const baseY = (padT + plotH).toFixed(1);

      bodySvg = `
        <path d="${inc.d} L${lastX},${baseY} L${firstX},${baseY} Z" fill="url(#incAreaGrad)" />
        <path d="${exp.d} L${lastX},${baseY} L${firstX},${baseY} Z" fill="url(#expAreaGrad)" />
        <path d="${inc.d}" fill="none" stroke="#10B981" stroke-width="2.8" stroke-linecap="round" class="draw-path" />
        <path d="${exp.d}" fill="none" stroke="#EF4444" stroke-width="2.6" stroke-linecap="round" class="draw-path" />
        <path d="${sav.d}" fill="none" stroke="#1F6E5C" stroke-width="2" stroke-dasharray="5 4" stroke-linecap="round" />`;

      series.forEach((s, i) => {
        const cx = padL + stepW * i + stepW / 2;
        bodySvg += `
          <circle cx="${cx.toFixed(1)}" cy="${yFor(s.income).toFixed(1)}" r="4" fill="#10B981" stroke="var(--surface-solid)" stroke-width="2" />
          <circle cx="${cx.toFixed(1)}" cy="${yFor(s.expense).toFixed(1)}" r="4" fill="#EF4444" stroke="var(--surface-solid)" stroke-width="2" />
          <circle cx="${cx.toFixed(1)}" cy="${yFor(Math.max(0, s.savings)).toFixed(1)}" r="3.4" fill="#1F6E5C" stroke="var(--surface-solid)" stroke-width="1.8" />`;
        labelsSvg += `<text x="${cx.toFixed(1)}" y="${h - 10}" text-anchor="middle" fill="${s.isActive ? "var(--brand)" : "var(--text-muted)"}" font-size="11.5" font-weight="${s.isActive ? "700" : "500"}">${escapeHtml(s.label)}</text>`;
        hitSvg += `<rect x="${(padL + stepW * i).toFixed(1)}" y="${padT}" width="${stepW.toFixed(1)}" height="${plotH}" fill="transparent" class="chart-hit" data-idx="${i}" />`;
      });
    }

    container.innerHTML = `
      <svg viewBox="0 0 ${w} ${h}" class="chart-svg" role="img" aria-label="Monthly Income vs Expenses Chart">
        <defs>
          <linearGradient id="incBarGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#10B981" />
            <stop offset="100%" stop-color="#059669" stop-opacity="0.82" />
          </linearGradient>
          <linearGradient id="expBarGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#F87171" />
            <stop offset="100%" stop-color="#EF4444" stop-opacity="0.84" />
          </linearGradient>
          <linearGradient id="incAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#10B981" stop-opacity="0.22" />
            <stop offset="100%" stop-color="#10B981" stop-opacity="0" />
          </linearGradient>
          <linearGradient id="expAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#EF4444" stop-opacity="0.14" />
            <stop offset="100%" stop-color="#EF4444" stop-opacity="0" />
          </linearGradient>
        </defs>
        ${gridSvg}
        ${bodySvg}
        ${labelsSvg}
        ${hitSvg}
      </svg>`;

    container.querySelectorAll(".chart-hit").forEach((rect) => {
      rect.addEventListener("mouseenter", (e) => {
        const s = series[Number(rect.dataset.idx)];
        const rate = s.income > 0 ? Math.round((s.savings / s.income) * 100) : 0;
        showTooltip(e, `
          <div class="tt-title">${escapeHtml(s.fullLabel)}</div>
          <div class="tt-row"><span><i class="dot dot-emerald"></i>Income</span><strong class="tabular">${escapeHtml(formatCurrency(s.income, currency))}</strong></div>
          <div class="tt-row"><span><i class="dot dot-coral"></i>Expenses</span><strong class="tabular">${escapeHtml(formatCurrency(s.expense, currency))}</strong></div>
          <div class="tt-divider"></div>
          <div class="tt-row"><span><i class="dot dot-teal"></i>Net Savings</span><strong class="tabular">${escapeHtml(formatCurrency(s.savings, currency))} (${rate}%)</strong></div>
        `);
      });
      rect.addEventListener("mousemove", positionTooltip);
      rect.addEventListener("mouseleave", hideTooltip);
    });
  }

  function renderDonutChart(container, items, currency) {
    if (!container) return;
    const total = items.reduce((acc, item) => acc + item.value, 0);
    if (!items.length || total <= 0) {
      container.innerHTML = `<div class="chart-empty">No expense data for this month yet. Log an expense to view category breakdown.</div>`;
      return;
    }

    const size = 210;
    const cx = size / 2;
    const cy = size / 2;
    const r = 74;
    const strokeW = 24;
    const circ = 2 * Math.PI * r;

    let offset = 0;
    const slicesSvg = items.map((item, idx) => {
      const frac = item.value / total;
      const dash = Math.max(0, frac * circ - 2.2);
      const curOffset = offset;
      offset += frac * circ;
      return `
        <circle
          cx="${cx}" cy="${cy}" r="${r}"
          fill="none"
          stroke="${item.color}"
          stroke-width="${strokeW}"
          stroke-dasharray="${dash.toFixed(2)} ${circ.toFixed(2)}"
          stroke-dashoffset="${(-curOffset).toFixed(2)}"
          stroke-linecap="butt"
          transform="rotate(-90 ${cx} ${cy})"
          class="donut-slice"
          data-idx="${idx}"
        />`;
    }).join("");

    const legendHtml = items.map((item, idx) => {
      const pct = Math.round((item.value / total) * 100);
      return `
        <button type="button" class="donut-legend-item" data-idx="${idx}">
          <span class="legend-left">
            <i class="legend-dot" style="background:${item.color}"></i>
            <span class="legend-name">${escapeHtml(item.label)}</span>
          </span>
          <span class="legend-right tabular">
            <strong>${escapeHtml(formatCurrency(item.value, currency))}</strong>
            <small>${pct}%</small>
          </span>
        </button>`;
    }).join("");

    container.innerHTML = `
      <div class="donut-svg-wrap">
        <svg viewBox="0 0 ${size} ${size}" class="donut-svg" role="img" aria-label="Category Spending Donut Chart">
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--chart-track)" stroke-width="${strokeW}" />
          ${slicesSvg}
        </svg>
        <div class="donut-center">
          <span class="donut-center-label" id="dcLabel">Total Spent</span>
          <strong class="donut-center-val tabular" id="dcVal">${escapeHtml(formatShortNumber(total, currency))}</strong>
          <small class="donut-center-pct" id="dcPct">${items.length} categories</small>
        </div>
      </div>
      <div class="donut-legend">${legendHtml}</div>`;

    const dcLabel = container.querySelector("#dcLabel");
    const dcVal = container.querySelector("#dcVal");
    const dcPct = container.querySelector("#dcPct");
    const slices = container.querySelectorAll(".donut-slice");
    const legendBtns = container.querySelectorAll(".donut-legend-item");

    const activate = (idx, event) => {
      const item = items[idx];
      if (!item) return;
      const pct = Math.round((item.value / total) * 100);
      slices.forEach((s, i) => {
        s.classList.toggle("active", i === idx);
        s.classList.toggle("dimmed", i !== idx);
      });
      legendBtns.forEach((b, i) => b.classList.toggle("active", i === idx));
      if (dcLabel) dcLabel.textContent = item.label;
      if (dcVal) dcVal.textContent = formatShortNumber(item.value, currency);
      if (dcPct) dcPct.textContent = `${pct}% of total`;
      if (event) {
        showTooltip(event, `
          <div class="tt-title">${escapeHtml(item.label)}</div>
          <div class="tt-row"><span><i class="dot" style="background:${item.color}"></i>Spent</span><strong class="tabular">${escapeHtml(formatCurrency(item.value, currency))}</strong></div>
          <div class="tt-row"><span>Share</span><strong class="tabular">${pct}%</strong></div>
        `);
      }
    };

    const reset = () => {
      slices.forEach((s) => s.classList.remove("active", "dimmed"));
      legendBtns.forEach((b) => b.classList.remove("active"));
      if (dcLabel) dcLabel.textContent = "Total Spent";
      if (dcVal) dcVal.textContent = formatShortNumber(total, currency);
      if (dcPct) dcPct.textContent = `${items.length} categories`;
      hideTooltip();
    };

    slices.forEach((s) => {
      const idx = Number(s.dataset.idx);
      s.addEventListener("mouseenter", (e) => activate(idx, e));
      s.addEventListener("mousemove", positionTooltip);
      s.addEventListener("mouseleave", reset);
    });

    legendBtns.forEach((b) => {
      const idx = Number(b.dataset.idx);
      b.addEventListener("mouseenter", () => activate(idx, null));
      b.addEventListener("mouseleave", reset);
      b.addEventListener("focus", () => activate(idx, null));
      b.addEventListener("blur", reset);
    });
  }

  return { renderSparkline, renderTrendChart, renderDonutChart, hideTooltip };
})();
