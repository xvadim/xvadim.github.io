(function () {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";
  const N_MIN = 1;
  const N_MAX = 10;
  const LINEAR_Y_MAX_WITH_FACT = 1000;
  const LINEAR_Y_MAX_NO_FACT = 100;
  const LOG_Y_MAX_WITH_FACT = 7; // Covers up to 10! = 3 628 800
  const LOG_Y_MAX_NO_FACT = 3;   // Covers up to 10³ = 1 000

  // Exact integer factorials for n = 0..20
  const FACTORIALS = [1];
  for (let i = 1; i <= N_MAX; i++) {
    FACTORIALS[i] = FACTORIALS[i - 1] * i;
  }

  // Lanczos approximation for Gamma(x + 1) to draw a smooth O(n!) curve
  function gammaPlusOne(x) {
    if (Number.isInteger(x) && x >= 0 && x <= N_MAX) {
      return FACTORIALS[x];
    }
    const z = x + 1;
    const p = [
      676.5203681218851,
      -1259.1392167224028,
      771.32342877765313,
      -176.61502916214059,
      12.507343278686905,
      -0.13857109526572012,
      9.9843695780195716e-6,
      1.5056327351493116e-7
    ];
    let t = z - 1;
    let a = 0.99999999999980993;
    for (let i = 0; i < p.length; i++) {
      a += p[i] / (t + i + 1);
    }
    const g = 7;
    const w = t + g + 0.5;
    return Math.sqrt(2 * Math.PI) * Math.pow(w, t + 0.5) * Math.exp(-w) * a;
  }

  // 7 Big O functions from Lecture 2
  const FUNCTIONS = [
    {
      id: "const",
      name: "O(1)",
      label: "Константна",
      example: "Доступ до елемента масиву за індексом",
      colorVar: "--series-1",
      eval: () => 1,
      miniLog: false,
      miniYMax: 2
    },
    {
      id: "log",
      name: "O(log n)",
      label: "Логарифмічна",
      example: "Бінарний пошук у відсортованому масиві",
      colorVar: "--series-2",
      eval: (n) => Math.log2(n),
      miniLog: false,
      miniYMax: 4
    },
    {
      id: "linear",
      name: "O(n)",
      label: "Лінійна",
      example: "Послідовний перегляд елементів масиву",
      colorVar: "--series-3",
      eval: (n) => n,
      miniLog: false,
      miniYMax: 10
    },
    {
      id: "nlogn",
      name: "O(n · log n)",
      label: "Лінійно-логарифмічна",
      example: "Сортування злиттям (merge sort)",
      colorVar: "--series-4",
      eval: (n) => n * Math.log2(n),
      miniLog: false,
      miniYMax: 40
    },
    {
      id: "quad",
      name: "O(n²)",
      label: "Квадратична",
      example: "Сортування бульбашкою (bubble sort)",
      colorVar: "--series-5",
      eval: (n) => n * n,
      miniLog: false,
      miniYMax: 100
    },
    {
      id: "cubic",
      name: "O(n³)",
      label: "Кубічна",
      example: "Алгоритми з трьома вкладеними циклами",
      colorVar: "--series-6",
      eval: (n) => n * n * n,
      miniLog: false,
      miniYMax: 1000
    },
    {
      id: "fact",
      name: "O(n!)",
      label: "Факторіальна (шкала log₁₀)",
      example: "Перебір усіх можливих комбінацій",
      colorVar: "--series-7",
      eval: (n) => gammaPlusOne(n),
      miniLog: true,
      miniYMax: LOG_Y_MAX_WITH_FACT
    }
  ];

  // Application State
  const state = {
    n: 6,
    scale: "linear", // "linear" | "log"
    hidden: new Set()
  };

  // DOM Elements
  const sliderEl = document.getElementById("n-slider");
  const nValueEl = document.getElementById("n-value");
  const scaleLinearBtn = document.getElementById("scale-linear");
  const scaleLogBtn = document.getElementById("scale-log");
  const scaleNoteEl = document.getElementById("chart-scale-note");
  const toggleFactorialEl = document.getElementById("toggle-factorial");
  const tableHeadRow = document.getElementById("table-head-row");
  const tableValuesRow = document.getElementById("table-values-row");
  const legendEl = document.getElementById("chart-legend");
  const mainChartSvg = document.getElementById("main-chart");
  const smallMultiplesEl = document.getElementById("small-multiples");
  const themeToggleBtn = document.getElementById("theme-toggle");
  const themeIconEl = document.getElementById("theme-icon");
  const themeLabelEl = document.getElementById("theme-label");

  // SVG Helpers
  function createSvgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, String(v));
    }
    return el;
  }

  function toSuperscript(numStr) {
    const map = {
      "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴",
      "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻"
    };
    return String(numStr).replace(/[0-9-]/g, (ch) => map[ch] || ch);
  }

  function formatNumber(val) {
    if (!Number.isFinite(val)) return "∞";
    if (Math.abs(val - Math.round(val)) < 1e-9) {
      const intVal = Math.round(val);
      if (intVal >= 1e7) {
        const exp = Math.floor(Math.log10(intVal));
        const mantissa = (intVal / Math.pow(10, exp)).toFixed(2);
        return `${mantissa} × 10${toSuperscript(exp)}`;
      }
      return intVal.toString().replace(/\B(?=(\d{3})+(?!\d))/g, "\u202F");
    }
    return val.toFixed(2);
  }

  function formatExactTitle(fn, n, val) {
    if (fn.id === "fact" && n <= N_MAX) {
      return `${n}! = ${FACTORIALS[n].toLocaleString("uk-UA")}`;
    }
    if (Math.abs(val - Math.round(val)) < 1e-9) {
      return `${fn.name} при n = ${n}: ${Math.round(val).toLocaleString("uk-UA")}`;
    }
    return `${fn.name} при n = ${n}: ${val.toFixed(4)}`;
  }

  // =========================================================================
  // Theme Management (Light / Dark)
  // =========================================================================
  const SUN_SVG = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
         stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="4"></circle>
      <line x1="12" y1="2" x2="12" y2="5"></line>
      <line x1="12" y1="19" x2="12" y2="22"></line>
      <line x1="4.93" y1="4.93" x2="7.05" y2="7.05"></line>
      <line x1="16.95" y1="16.95" x2="19.07" y2="19.07"></line>
      <line x1="2" y1="12" x2="5" y2="12"></line>
      <line x1="19" y1="12" x2="22" y2="12"></line>
      <line x1="4.93" y1="19.07" x2="7.05" y2="16.95"></line>
      <line x1="16.95" y1="7.05" x2="19.07" y2="4.93"></line>
    </svg>`;

  const MOON_SVG = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
         stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
    </svg>`;

  function applyTheme(theme) {
    const isDark = theme === "dark";
    if (isDark) {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    themeToggleBtn.setAttribute("aria-pressed", String(isDark));
    themeIconEl.innerHTML = isDark ? SUN_SVG : MOON_SVG;
    themeLabelEl.textContent = isDark ? "Світла тема" : "Темна тема";
  }

  function initTheme() {
    let saved = null;
    try {
      saved = localStorage.getItem("academic-theme");
    } catch (_) {
      // Ignore storage restrictions
    }
    const prefersDark =
      window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(saved || (prefersDark ? "dark" : "light"));

    themeToggleBtn.addEventListener("click", () => {
      const currentDark = document.documentElement.getAttribute("data-theme") === "dark";
      const next = currentDark ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem("academic-theme", next);
      } catch (_) {
        // Ignore storage restrictions
      }
    });
  }

  // =========================================================================
  // 2-Row Table Initialization & Updates
  // =========================================================================
  const tableValueCells = new Map();

  function buildTable() {
    tableHeadRow.innerHTML = "";
    tableValuesRow.innerHTML = "";

    for (const fn of FUNCTIONS) {
      const th = document.createElement("th");
      th.scope = "col";
      th.innerHTML = `<span class="fn-swatch" style="background-color: var(${fn.colorVar})"></span>${fn.name}`;
      tableHeadRow.appendChild(th);

      const td = document.createElement("td");
      td.dataset.fn = fn.id;
      tableValuesRow.appendChild(td);
      tableValueCells.set(fn.id, td);
    }
  }

  function updateTable() {
    const n = state.n;
    for (const fn of FUNCTIONS) {
      const val = fn.eval(n);
      const cell = tableValueCells.get(fn.id);
      cell.textContent = formatNumber(val);
      cell.title = formatExactTitle(fn, n, val);
      cell.classList.toggle("value-overflow", val >= 1e7);
    }
  }

  // =========================================================================
  // Interactive Legend
  // =========================================================================
  const legendButtons = new Map();

  function syncFactorialControls() {
    const showFact = !state.hidden.has("fact");
    toggleFactorialEl.checked = showFact;
    const factBtn = legendButtons.get("fact");
    if (factBtn) {
      factBtn.classList.toggle("is-muted", !showFact);
      factBtn.setAttribute("aria-pressed", String(showFact));
    }
    updateScaleNote();
  }

  function buildLegend() {
    legendEl.innerHTML = "";
    legendButtons.clear();
    for (const fn of FUNCTIONS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "legend-item";
      btn.dataset.fn = fn.id;
      btn.setAttribute("aria-pressed", "true");
      btn.innerHTML = `<span class="legend-dot" style="background-color: var(${fn.colorVar})"></span><span>${fn.name}</span>`;
      btn.addEventListener("click", () => {
        if (state.hidden.has(fn.id)) {
          state.hidden.delete(fn.id);
          btn.classList.remove("is-muted");
          btn.setAttribute("aria-pressed", "true");
        } else {
          state.hidden.add(fn.id);
          btn.classList.add("is-muted");
          btn.setAttribute("aria-pressed", "false");
        }
        if (fn.id === "fact") {
          syncFactorialControls();
        }
        renderMainChart();
      });
      legendButtons.set(fn.id, btn);
      legendEl.appendChild(btn);
    }
  }

  // =========================================================================
  // Combined Main Chart (SVG)
  // =========================================================================
  const MAIN_DIM = {
    width: 960,
    height: 440,
    margin: { top: 24, right: 28, bottom: 52, left: 72 }
  };

  function mainX(val) {
    const { width, margin } = MAIN_DIM;
    const plotW = width - margin.left - margin.right;
    return margin.left + ((val - N_MIN) / (N_MAX - N_MIN)) * plotW;
  }

  function getLinearYMax() {
    return state.hidden.has("fact") ? LINEAR_Y_MAX_NO_FACT : LINEAR_Y_MAX_WITH_FACT;
  }

  function getLogYMaxExp() {
    return state.hidden.has("fact") ? LOG_Y_MAX_NO_FACT : LOG_Y_MAX_WITH_FACT;
  }

  function mainY(val) {
    const { height, margin } = MAIN_DIM;
    const plotH = height - margin.top - margin.bottom;
    if (state.scale === "linear") {
      const ratio = val / getLinearYMax();
      return margin.top + plotH * (1 - ratio);
    }
    // Log scale: log10(1 + y) mapped to [0, current log max]
    const logVal = Math.log10(1 + Math.max(0, val));
    const ratio = logVal / getLogYMaxExp();
    return margin.top + plotH * (1 - ratio);
  }

  function renderMainChart() {
    const { width, height, margin } = MAIN_DIM;
    const plotW = width - margin.left - margin.right;
    const plotH = height - margin.top - margin.bottom;

    mainChartSvg.innerHTML = "";

    // Clip path for curves
    const defs = createSvgEl("defs");
    const clip = createSvgEl("clipPath", { id: "main-plot-clip" });
    clip.appendChild(
      createSvgEl("rect", {
        x: margin.left,
        y: margin.top,
        width: plotW,
        height: plotH
      })
    );
    defs.appendChild(clip);
    mainChartSvg.appendChild(defs);

    // Plot border background
    mainChartSvg.appendChild(
      createSvgEl("rect", {
        x: margin.left,
        y: margin.top,
        width: plotW,
        height: plotH,
        fill: "none",
        stroke: "var(--border-color)",
        "stroke-width": 1
      })
    );

    // Y-axis gridlines & labels
    const showFact = !state.hidden.has("fact");
    const linearYMax = getLinearYMax();
    const yTicks =
      state.scale === "linear"
        ? showFact
          ? [
              { val: 0, label: "0" },
              { val: 200, label: "200" },
              { val: 400, label: "400" },
              { val: 600, label: "600" },
              { val: 800, label: "800" },
              { val: 1000, label: "1 000" }
            ]
          : [
              { val: 0, label: "0" },
              { val: 20, label: "20" },
              { val: 40, label: "40" },
              { val: 60, label: "60" },
              { val: 80, label: "80" },
              { val: 100, label: "100" }
            ]
        : showFact
          ? [
              { val: 0, label: "0" },
              { val: 1e1, label: "10¹" },
              { val: 1e2, label: "10²" },
              { val: 1e3, label: "10³" },
              { val: 1e4, label: "10⁴" },
              { val: 1e5, label: "10⁵" },
              { val: 1e6, label: "10⁶" },
              { val: 1e7, label: "10⁷" }
            ]
          : [
              { val: 0, label: "0" },
              { val: 1e1, label: "10¹" },
              { val: 1e2, label: "10²" },
              { val: 1e3, label: "10³" }
            ];

    for (const tick of yTicks) {
      const yPos = mainY(tick.val);
      mainChartSvg.appendChild(
        createSvgEl("line", {
          x1: margin.left,
          y1: yPos,
          x2: margin.left + plotW,
          y2: yPos,
          stroke: "var(--chart-grid)",
          "stroke-width": 1
        })
      );
      const label = createSvgEl("text", {
        x: margin.left - 10,
        y: yPos + 4,
        "text-anchor": "end",
        fill: "var(--chart-axis)",
        "font-family": "var(--font-mono)",
        "font-size": 11
      });
      label.textContent = tick.label;
      mainChartSvg.appendChild(label);
    }

    // X-axis gridlines & labels
    const xTicks = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    for (const xVal of xTicks) {
      const xPos = mainX(xVal);
      mainChartSvg.appendChild(
        createSvgEl("line", {
          x1: xPos,
          y1: margin.top,
          x2: xPos,
          y2: margin.top + plotH,
          stroke: "var(--chart-grid)",
          "stroke-width": 1
        })
      );
      const label = createSvgEl("text", {
        x: xPos,
        y: margin.top + plotH + 18,
        "text-anchor": "middle",
        fill: "var(--chart-axis)",
        "font-family": "var(--font-mono)",
        "font-size": 11
      });
      label.textContent = String(xVal);
      mainChartSvg.appendChild(label);
    }

    // Axis Titles
    const xTitle = createSvgEl("text", {
      x: margin.left + plotW / 2,
      y: height - 10,
      "text-anchor": "middle",
      fill: "var(--text-secondary)",
      "font-family": "var(--font-sans)",
      "font-size": 12,
      "font-weight": 600
    });
    xTitle.textContent = "Розмір вхідних даних (n)";
    mainChartSvg.appendChild(xTitle);

    const yTitle = createSvgEl("text", {
      x: 18,
      y: margin.top + plotH / 2,
      "text-anchor": "middle",
      fill: "var(--text-secondary)",
      "font-family": "var(--font-sans)",
      "font-size": 12,
      "font-weight": 600,
      transform: `rotate(-90, 18, ${margin.top + plotH / 2})`
    });
    yTitle.textContent =
      state.scale === "linear"
        ? "Кількість операцій f(n)"
        : "Кількість операцій f(n) [log₁₀]";
    mainChartSvg.appendChild(yTitle);

    // Reference vertical line at current n
    const refX = mainX(state.n);
    mainChartSvg.appendChild(
      createSvgEl("line", {
        x1: refX,
        y1: margin.top,
        x2: refX,
        y2: margin.top + plotH,
        stroke: "var(--chart-ref-line)",
        "stroke-width": 1.5,
        "stroke-dasharray": "5 4",
        opacity: 0.75
      })
    );

    // Curves group (clipped to plot area)
    const curvesGroup = createSvgEl("g", { "clip-path": "url(#main-plot-clip)" });
    const step = 0.05;

    for (const fn of FUNCTIONS) {
      if (state.hidden.has(fn.id)) continue;

      const pts = [];
      for (let x = N_MIN; x <= N_MAX + 1e-6; x += step) {
        const clampedX = Math.min(x, N_MAX);
        const yVal = fn.eval(clampedX);
        // Avoid extreme coordinates way above the linear ceiling
        if (state.scale === "linear" && yVal > linearYMax * 3) {
          pts.push(`${mainX(clampedX).toFixed(2)},${mainY(linearYMax * 3).toFixed(2)}`);
          break;
        }
        pts.push(`${mainX(clampedX).toFixed(2)},${mainY(yVal).toFixed(2)}`);
      }

      curvesGroup.appendChild(
        createSvgEl("polyline", {
          points: pts.join(" "),
          fill: "none",
          stroke: `var(${fn.colorVar})`,
          "stroke-width": 2.4,
          "stroke-linecap": "round",
          "stroke-linejoin": "round"
        })
      );
    }
    mainChartSvg.appendChild(curvesGroup);

    // Active Point Markers at current n
    const pointsGroup = createSvgEl("g");
    for (const fn of FUNCTIONS) {
      if (state.hidden.has(fn.id)) continue;

      const val = fn.eval(state.n);
      const px = refX;

      if (state.scale === "linear" && val > linearYMax) {
        // Upward triangle indicator at top border when value exceeds linear Y max
        const topY = margin.top;
        const tri = createSvgEl("polygon", {
          points: `${px},${topY - 7} ${px - 5},${topY + 2} ${px + 5},${topY + 2}`,
          fill: `var(${fn.colorVar})`,
          stroke: "var(--bg-surface)",
          "stroke-width": 1.2
        });
        const titleEl = createSvgEl("title");
        titleEl.textContent = `${formatExactTitle(fn, state.n, val)} (вище межі шкали)`;
        tri.appendChild(titleEl);
        pointsGroup.appendChild(tri);
      } else {
        const py = mainY(val);
        const dot = createSvgEl("circle", {
          cx: px,
          cy: py,
          r: 5.2,
          fill: `var(${fn.colorVar})`,
          stroke: "var(--bg-surface)",
          "stroke-width": 2
        });
        const titleEl = createSvgEl("title");
        titleEl.textContent = formatExactTitle(fn, state.n, val);
        dot.appendChild(titleEl);
        pointsGroup.appendChild(dot);
      }
    }
    mainChartSvg.appendChild(pointsGroup);

    // Current n tag on top of reference line
    const nBadgeText = createSvgEl("text", {
      x: refX,
      y: margin.top - 8,
      "text-anchor": "middle",
      fill: "var(--chart-ref-line)",
      "font-family": "var(--font-mono)",
      "font-size": 11,
      "font-weight": 700
    });
    nBadgeText.textContent = `n = ${state.n}`;
    mainChartSvg.appendChild(nBadgeText);
  }

  // =========================================================================
  // Individual Mini-Charts (Small Multiples)
  // =========================================================================
  const MINI_DIM = {
    width: 260,
    height: 120,
    margin: { top: 12, right: 12, bottom: 24, left: 38 }
  };

  const miniRefs = new Map();

  function miniX(val) {
    const { width, margin } = MINI_DIM;
    const plotW = width - margin.left - margin.right;
    return margin.left + ((val - N_MIN) / (N_MAX - N_MIN)) * plotW;
  }

  function miniY(fn, val) {
    const { height, margin } = MINI_DIM;
    const plotH = height - margin.top - margin.bottom;
    if (fn.miniLog) {
      const ratio = Math.log10(1 + Math.max(0, val)) / fn.miniYMax;
      return margin.top + plotH * (1 - ratio);
    }
    const ratio = val / fn.miniYMax;
    return margin.top + plotH * (1 - ratio);
  }

  function buildMiniCharts() {
    smallMultiplesEl.innerHTML = "";
    const { width, height, margin } = MINI_DIM;
    const plotW = width - margin.left - margin.right;
    const plotH = height - margin.top - margin.bottom;

    for (const fn of FUNCTIONS) {
      const card = document.createElement("article");
      card.className = "mini-chart-card";

      const top = document.createElement("div");
      top.className = "mini-chart-top";

      const title = document.createElement("h3");
      title.className = "mini-chart-title";
      title.innerHTML = `<span class="legend-dot" style="background-color: var(${fn.colorVar})"></span><span>${fn.name}</span>`;

      const valBadge = document.createElement("span");
      valBadge.className = "mini-chart-val";
      top.appendChild(title);
      top.appendChild(valBadge);

      const desc = document.createElement("p");
      desc.className = "mini-chart-desc";
      desc.textContent = `${fn.label} · ${fn.example}`;

      const svg = createSvgEl("svg", {
        class: "mini-chart-svg",
        viewBox: `0 0 ${width} ${height}`,
        role: "img",
        "aria-label": `Графік функції ${fn.name}`
      });

      // Horizontal gridlines (0, 50%, 100%)
      const yLevels = [0, 0.5, 1];
      for (const ratio of yLevels) {
        const yPos = margin.top + plotH * (1 - ratio);
        svg.appendChild(
          createSvgEl("line", {
            x1: margin.left,
            y1: yPos,
            x2: margin.left + plotW,
            y2: yPos,
            stroke: "var(--chart-grid)",
            "stroke-width": 1
          })
        );
        const yLabel = createSvgEl("text", {
          x: margin.left - 5,
          y: yPos + 3,
          "text-anchor": "end",
          fill: "var(--chart-axis)",
          "font-family": "var(--font-mono)",
          "font-size": 9
        });
        if (fn.miniLog) {
          const exp = Math.round(ratio * fn.miniYMax);
          yLabel.textContent = ratio === 0 ? "0" : `10${toSuperscript(exp)}`;
        } else {
          const raw = ratio * fn.miniYMax;
          yLabel.textContent = raw >= 1000 ? `${raw / 1000}k` : String(raw);
        }
        svg.appendChild(yLabel);
      }

      // X-axis tick labels (1, 5, 10)
      for (const xVal of [1, 5, 10]) {
        const xPos = miniX(xVal);
        const xLabel = createSvgEl("text", {
          x: xPos,
          y: margin.top + plotH + 14,
          "text-anchor": "middle",
          fill: "var(--chart-axis)",
          "font-family": "var(--font-mono)",
          "font-size": 9
        });
        xLabel.textContent = String(xVal);
        svg.appendChild(xLabel);
      }

      // Curve + subtle area fill
      const curvePts = [];
      for (let x = N_MIN; x <= N_MAX + 1e-6; x += 0.2) {
        const cx = Math.min(x, N_MAX);
        curvePts.push(`${miniX(cx).toFixed(2)},${miniY(fn, fn.eval(cx)).toFixed(2)}`);
      }
      const baselineY = (margin.top + plotH).toFixed(2);
      const areaPts = [
        `${miniX(N_MIN).toFixed(2)},${baselineY}`,
        ...curvePts,
        `${miniX(N_MAX).toFixed(2)},${baselineY}`
      ];

      svg.appendChild(
        createSvgEl("polygon", {
          points: areaPts.join(" "),
          fill: `var(${fn.colorVar})`,
          opacity: 0.12
        })
      );

      svg.appendChild(
        createSvgEl("polyline", {
          points: curvePts.join(" "),
          fill: "none",
          stroke: `var(${fn.colorVar})`,
          "stroke-width": 2,
          "stroke-linecap": "round",
          "stroke-linejoin": "round"
        })
      );

      // Dynamic reference line & moving point
      const refLine = createSvgEl("line", {
        x1: miniX(state.n),
        y1: margin.top,
        x2: miniX(state.n),
        y2: margin.top + plotH,
        stroke: "var(--chart-ref-line)",
        "stroke-width": 1,
        "stroke-dasharray": "3 3",
        opacity: 0.65
      });
      svg.appendChild(refLine);

      const dot = createSvgEl("circle", {
        cx: miniX(state.n),
        cy: miniY(fn, fn.eval(state.n)),
        r: 4.5,
        fill: `var(${fn.colorVar})`,
        stroke: "var(--bg-surface)",
        "stroke-width": 1.8
      });
      svg.appendChild(dot);

      card.appendChild(top);
      card.appendChild(desc);
      card.appendChild(svg);
      smallMultiplesEl.appendChild(card);

      miniRefs.set(fn.id, { valBadge, refLine, dot });
    }
  }

  function updateMiniCharts() {
    const n = state.n;
    const xPos = miniX(n);
    for (const fn of FUNCTIONS) {
      const val = fn.eval(n);
      const yPos = miniY(fn, val);
      const ref = miniRefs.get(fn.id);
      ref.valBadge.textContent = formatNumber(val);
      ref.valBadge.title = formatExactTitle(fn, n, val);
      ref.refLine.setAttribute("x1", String(xPos));
      ref.refLine.setAttribute("x2", String(xPos));
      ref.dot.setAttribute("cx", String(xPos));
      ref.dot.setAttribute("cy", String(yPos));
    }
  }

  // =========================================================================
  // Master Update & Event Listeners
  // =========================================================================
  function updateAll() {
    nValueEl.textContent = `n = ${state.n}`;
    updateTable();
    renderMainChart();
    updateMiniCharts();
  }

  function updateScaleNote() {
    const showFact = !state.hidden.has("fact");
    if (state.scale === "linear") {
      scaleNoteEl.textContent = showFact
        ? "Вісь Y обмежена значенням 1 000 для наочності; вимкніть O(n!), щоб збільшити масштаб до 100 для решти функцій."
        : "O(n!) приховано — масштаб осі Y автоматично адаптовано до 100 для детального порівняння інших функцій.";
    } else {
      scaleNoteEl.textContent = showFact
        ? "Логарифмічна шкала Y (log₁₀, до 10⁷) відображає всі функції разом із O(n!)."
        : "Логарифмічна шкала Y (log₁₀, до 10³) адаптована без O(n!) для детальнішого огляду інших функцій.";
    }
  }

  function setScale(newScale) {
    state.scale = newScale;
    scaleLinearBtn.setAttribute("aria-pressed", String(newScale === "linear"));
    scaleLogBtn.setAttribute("aria-pressed", String(newScale === "log"));
    updateScaleNote();
    renderMainChart();
  }

  function init() {
    initTheme();
    buildTable();
    buildLegend();
    buildMiniCharts();
    syncFactorialControls();
    updateAll();

    sliderEl.addEventListener("input", (event) => {
      state.n = Number(event.target.value);
      updateAll();
    });

    scaleLinearBtn.addEventListener("click", () => setScale("linear"));
    scaleLogBtn.addEventListener("click", () => setScale("log"));

    toggleFactorialEl.addEventListener("change", (event) => {
      if (event.target.checked) {
        state.hidden.delete("fact");
      } else {
        state.hidden.add("fact");
      }
      syncFactorialControls();
      renderMainChart();
    });

    initBinarySearch();
  }

  // =========================================================================
  // Binary Search Interactive Visualization (O(log n), no code block)
  // =========================================================================
  function initBinarySearch() {
    const arrayEl = document.getElementById("bsearch-array");
    const targetInput = document.getElementById("bsearch-target");
    const messageEl = document.getElementById("bsearch-message");
    const compsEl = document.getElementById("bsearch-comps");
    const resultEl = document.getElementById("bsearch-result");
    const nextBtn = document.getElementById("bsearch-next");
    const resetBtn = document.getElementById("bsearch-reset");
    const shuffleBtn = document.getElementById("bsearch-shuffle");
    const progressEl = document.getElementById("bsearch-progress");

    if (!arrayEl) return;

    let arr = [3, 7, 12, 18, 24, 31, 39, 45, 52, 64, 78];
    let target = 45;
    let steps = [];
    let stepIndex = 0;

    function generateSortedArray(len = 11) {
      const set = new Set();
      while (set.size < len) {
        set.add(Math.floor(Math.random() * 94) + 3);
      }
      return Array.from(set).sort((a, b) => a - b);
    }

    function buildSteps(sortedArr, key) {
      let lo = 0;
      let hi = sortedArr.length - 1;
      let comparisons = 0;

      const trace = [
        {
          lo,
          hi,
          mid: null,
          foundIdx: null,
          done: false,
          comparisons: 0,
          resultText: "—",
          message: `Шукаємо значення ${key} у відсортованому діапазоні [${lo}..${hi}]. Натисніть «Далі →».`
        }
      ];

      while (lo <= hi) {
        const mid = Math.floor((lo + hi) / 2);
        comparisons++;
        const midVal = sortedArr[mid];

        if (midVal === key) {
          trace.push({
            lo,
            hi,
            mid,
            foundIdx: mid,
            done: true,
            comparisons,
            resultText: String(mid),
            message: `Середній елемент arr[${mid}] = ${midVal} дорівнює ${key} — індекс знайдено за ${comparisons} порівнянь!`
          });
          return trace;
        }

        if (midVal < key) {
          trace.push({
            lo,
            hi,
            mid,
            foundIdx: null,
            done: false,
            comparisons,
            resultText: "—",
            message: `arr[${mid}] = ${midVal} < ${key} — відкидаємо ліву частину [${lo}..${mid}], переходимо до [${mid + 1}..${hi}].`
          });
          lo = mid + 1;
        } else {
          trace.push({
            lo,
            hi,
            mid,
            foundIdx: null,
            done: false,
            comparisons,
            resultText: "—",
            message: `arr[${mid}] = ${midVal} > ${key} — відкидаємо праву частину [${mid}..${hi}], переходимо до [${lo}..${mid - 1}].`
          });
          hi = mid - 1;
        }
      }

      trace.push({
        lo,
        hi,
        mid: null,
        foundIdx: -1,
        done: true,
        comparisons,
        resultText: "-1",
        message: `Діапазон пошуку порожній (L > R): значення ${key} у масиві відсутнє. Повертаємо -1.`
      });

      return trace;
    }

    function rebuild(newTarget) {
      if (typeof newTarget === "number" && Number.isFinite(newTarget)) {
        target = newTarget;
        targetInput.value = String(target);
      }
      steps = buildSteps(arr, target);
      stepIndex = 0;
      render();
    }

    function render() {
      const step = steps[stepIndex];
      messageEl.textContent = step.message;
      compsEl.textContent = String(step.comparisons);
      resultEl.textContent = step.resultText;
      progressEl.textContent = `Крок ${stepIndex} / ${steps.length - 1}`;

      nextBtn.disabled = stepIndex >= steps.length - 1;
      resetBtn.disabled = stepIndex === 0;

      arrayEl.innerHTML = "";
      arr.forEach((val, idx) => {
        const slot = document.createElement("div");
        slot.className = "bsearch-slot";
        slot.setAttribute("role", "listitem");

        const outside = idx < step.lo || idx > step.hi;
        if (outside) slot.classList.add("is-discarded");
        if (step.mid === idx && step.foundIdx === null) slot.classList.add("is-mid");
        if (step.foundIdx === idx) slot.classList.add("is-found");

        const ptrRow = document.createElement("div");
        ptrRow.className = "bsearch-pointers";

        if (!step.done || step.foundIdx !== -1) {
          if (idx === step.lo && step.lo <= step.hi) {
            const p = document.createElement("span");
            p.className = "bsearch-ptr bsearch-ptr-l";
            p.textContent = "L";
            ptrRow.appendChild(p);
          }
          if (idx === step.mid) {
            const p = document.createElement("span");
            p.className = "bsearch-ptr bsearch-ptr-m";
            p.textContent = "M";
            ptrRow.appendChild(p);
          }
          if (idx === step.hi && step.lo <= step.hi) {
            const p = document.createElement("span");
            p.className = "bsearch-ptr bsearch-ptr-r";
            p.textContent = "R";
            ptrRow.appendChild(p);
          }
        }

        const cellBtn = document.createElement("button");
        cellBtn.type = "button";
        cellBtn.className = "bsearch-cell";
        cellBtn.textContent = String(val);
        cellBtn.title = `Обрати ${val} (індекс ${idx}) як шукане значення`;
        cellBtn.addEventListener("click", () => rebuild(val));

        const idxEl = document.createElement("span");
        idxEl.className = "bsearch-idx";
        idxEl.textContent = String(idx);

        slot.appendChild(ptrRow);
        slot.appendChild(cellBtn);
        slot.appendChild(idxEl);
        arrayEl.appendChild(slot);
      });
    }

    nextBtn.addEventListener("click", () => {
      if (stepIndex < steps.length - 1) {
        stepIndex++;
        render();
      }
    });

    resetBtn.addEventListener("click", () => {
      stepIndex = 0;
      render();
    });

    shuffleBtn.addEventListener("click", () => {
      arr = generateSortedArray(11);
      const randomIdx = Math.floor(Math.random() * arr.length);
      rebuild(arr[randomIdx]);
    });

    targetInput.addEventListener("change", () => {
      const parsed = Number(targetInput.value);
      if (Number.isFinite(parsed)) {
        rebuild(parsed);
      }
    });

    rebuild(target);
  }

  init();
})();
