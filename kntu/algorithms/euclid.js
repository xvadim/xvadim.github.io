(function () {
  "use strict";

  // =========================================================================
  // Theme Switcher (shared with index.html and other lectures)
  // =========================================================================
  const themeToggleBtn = document.getElementById("theme-toggle");
  const themeIconEl = document.getElementById("theme-icon");
  const themeLabelEl = document.getElementById("theme-label");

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
    } catch (_) {}
    const prefersDark =
      window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(saved || (prefersDark ? "dark" : "light"));

    themeToggleBtn.addEventListener("click", () => {
      const currentDark = document.documentElement.getAttribute("data-theme") === "dark";
      const next = currentDark ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem("academic-theme", next);
      } catch (_) {}
    });
  }

  // =========================================================================
  // Euclid's GCD Step-by-Step Engine
  // =========================================================================
  const inputA = document.getElementById("gcd-a");
  const inputB = document.getElementById("gcd-b");
  const messageEl = document.getElementById("gcd-message");
  const subsEl = document.getElementById("gcd-subs");
  const resultEl = document.getElementById("gcd-result");
  const valAEl = document.getElementById("gcd-val-a");
  const valBEl = document.getElementById("gcd-val-b");
  const barAEl = document.getElementById("gcd-bar-a");
  const barBEl = document.getElementById("gcd-bar-b");
  const logEl = document.getElementById("gcd-log");
  const nextBtn = document.getElementById("gcd-next");
  const resetBtn = document.getElementById("gcd-reset");
  const randomBtn = document.getElementById("gcd-random");
  const progressEl = document.getElementById("gcd-progress");
  const flowchartNodes = document.querySelectorAll("#gcd-flowchart .fc-node");

  const SAMPLE_PAIRS = [
    [48, 18],
    [54, 24],
    [84, 36],
    [63, 27],
    [72, 20],
    [45, 30],
    [56, 21],
    [35, 14]
  ];

  let initialA = 48;
  let initialB = 18;
  let steps = [];
  let stepIndex = 0;

  function clampInt(val, fallback) {
    const num = Math.round(Number(val));
    if (!Number.isFinite(num) || num < 1) return fallback;
    return Math.min(num, 999);
  }

  function buildEuclidSteps(startA, startB) {
    let a = startA;
    let b = startB;
    let subs = 0;
    const log = [];
    const trace = [];

    trace.push({
      node: "start",
      a,
      b,
      subs: 0,
      result: "—",
      updated: null,
      done: false,
      log: [],
      message: `Початок виконання алгоритму Евкліда для a = ${a}, b = ${b}. Натисніть «Далі →».`
    });

    log.push(`Вхідні дані: a = ${a}, b = ${b}`);
    trace.push({
      node: "input",
      a,
      b,
      subs: 0,
      result: "—",
      updated: null,
      done: false,
      log: log.slice(),
      message: `Зчитуємо вхідні натуральні числа: a = ${a}, b = ${b}.`
    });

    let guard = 0;
    while (a !== b && guard < 120) {
      guard++;
      trace.push({
        node: "eq",
        a,
        b,
        subs,
        result: "—",
        updated: null,
        done: false,
        log: log.slice(),
        message: `Перевіряємо умову a = b ?: ${a} ≠ ${b} (Ні) — переходимо до порівняння a > b ?.`
      });

      if (a > b) {
        trace.push({
          node: "gt",
          a,
          b,
          subs,
          result: "—",
          updated: null,
          done: false,
          log: log.slice(),
          message: `Перевіряємо умову a > b ?: ${a} > ${b} (Так) — віднімаємо b від a.`
        });

        const prevA = a;
        a = a - b;
        subs++;
        log.push(`a = ${prevA} − ${b} = ${a}  (пара: ${a}, ${b})`);

        trace.push({
          node: "sub-a",
          a,
          b,
          subs,
          result: "—",
          updated: "a",
          done: false,
          log: log.slice(),
          message: `Обчислюємо a = ${prevA} − ${b} = ${a}. Повертаємося до перевірки a = b ?.`
        });
      } else {
        trace.push({
          node: "gt",
          a,
          b,
          subs,
          result: "—",
          updated: null,
          done: false,
          log: log.slice(),
          message: `Перевіряємо умову a > b ?: ${a} > ${b} (Ні, бо b > a) — віднімаємо a від b.`
        });

        const prevB = b;
        b = b - a;
        subs++;
        log.push(`b = ${prevB} − ${a} = ${b}  (пара: ${a}, ${b})`);

        trace.push({
          node: "sub-b",
          a,
          b,
          subs,
          result: "—",
          updated: "b",
          done: false,
          log: log.slice(),
          message: `Обчислюємо b = ${prevB} − ${a} = ${b}. Повертаємося до перевірки a = b ?.`
        });
      }
    }

    trace.push({
      node: "eq",
      a,
      b,
      subs,
      result: "—",
      updated: null,
      done: false,
      log: log.slice(),
      message: `Перевіряємо умову a = b ?: ${a} = ${b} (Так!) — переходимо до виведення результату.`
    });

    log.push(`Результат: НСД(${startA}, ${startB}) = ${a}`);
    trace.push({
      node: "output",
      a,
      b,
      subs,
      result: String(a),
      updated: null,
      done: true,
      log: log.slice(),
      message: `Виводимо результат: НСД(${startA}, ${startB}) = ${a}.`
    });

    trace.push({
      node: "end",
      a,
      b,
      subs,
      result: String(a),
      updated: null,
      done: true,
      log: log.slice(),
      message: `Алгоритм завершено за ${subs} операцій віднімання. НСД(${startA}, ${startB}) = ${a}.`
    });

    return trace;
  }

  function render() {
    const step = steps[stepIndex];
    const maxRef = Math.max(initialA, initialB, 1);

    messageEl.textContent = step.message;
    subsEl.textContent = String(step.subs);
    resultEl.textContent = step.result;
    progressEl.textContent = `Крок ${stepIndex} / ${steps.length - 1}`;

    nextBtn.disabled = stepIndex >= steps.length - 1;
    resetBtn.disabled = stepIndex === 0;

    // Highlight active flowchart block
    flowchartNodes.forEach((nodeEl) => {
      const id = nodeEl.dataset.node;
      nodeEl.classList.remove("is-active", "is-done");
      if (id === step.node) {
        nodeEl.classList.add(step.done ? "is-done" : "is-active");
      }
    });

    // Update variable bars
    valAEl.textContent = String(step.a);
    valBEl.textContent = String(step.b);

    const pctA = Math.max(4, Math.round((step.a / maxRef) * 100));
    const pctB = Math.max(4, Math.round((step.b / maxRef) * 100));
    barAEl.style.width = `${pctA}%`;
    barBEl.style.width = `${pctB}%`;

    barAEl.classList.toggle("is-updated", step.updated === "a");
    barBEl.classList.toggle("is-updated", step.updated === "b");
    barAEl.classList.toggle("is-result", step.done);
    barBEl.classList.toggle("is-result", step.done);

    // Update trace log
    logEl.innerHTML = "";
    if (step.log.length === 0) {
      const li = document.createElement("li");
      li.className = "gcd-log-item";
      li.textContent = "Очікування запуску...";
      logEl.appendChild(li);
    } else {
      step.log.forEach((entry, idx) => {
        const li = document.createElement("li");
        li.className = "gcd-log-item";
        if (idx === step.log.length - 1) {
          li.classList.add(step.done ? "is-final" : "is-latest");
        }
        li.textContent = entry;
        logEl.appendChild(li);
      });
      logEl.scrollTop = logEl.scrollHeight;
    }
  }

  function rebuild(aVal, bVal) {
    initialA = clampInt(aVal, 48);
    initialB = clampInt(bVal, 18);
    inputA.value = String(initialA);
    inputB.value = String(initialB);
    steps = buildEuclidSteps(initialA, initialB);
    stepIndex = 0;
    render();
  }

  function init() {
    initTheme();
    rebuild(initialA, initialB);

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

    randomBtn.addEventListener("click", () => {
      const candidates = SAMPLE_PAIRS.filter(
        ([a, b]) => !(a === initialA && b === initialB)
      );
      const [nextA, nextB] = candidates[Math.floor(Math.random() * candidates.length)];
      rebuild(nextA, nextB);
    });

    inputA.addEventListener("change", () => rebuild(inputA.value, inputB.value));
    inputB.addEventListener("change", () => rebuild(inputA.value, inputB.value));
  }

  init();
})();
