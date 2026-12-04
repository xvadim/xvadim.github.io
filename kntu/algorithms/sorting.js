(function () {
  "use strict";

  const DEFAULT_ARRAY = [38, 14, 72, 25, 9, 61, 43, 19];

  function generateRandomArray(len = 8) {
    const set = new Set();
    while (set.size < len) {
      set.add(Math.floor(Math.random() * 88) + 8);
    }
    return Array.from(set);
  }

  // =========================================================================
  // Theme Switcher (same logic & storage key as lecture-02.html)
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
  // Python Implementations from Lecture 3
  // =========================================================================
  const BUBBLE_CODE = [
    "def bubble_sort(arr):",
    "    n = len(arr)",
    "    for j in range(1, n):",
    "        for i in range(0, n - j):",
    "            if arr[i] > arr[i + 1]:",
    "                arr[i], arr[i + 1] = arr[i + 1], arr[i]"
  ];

  const SELECTION_CODE = [
    "def selection_sort(arr):",
    "    n = len(arr)",
    "    for i in range(n - 1):",
    "        min_index = i",
    "        for j in range(i + 1, n):",
    "            if arr[j] < arr[min_index]:",
    "                min_index = j",
    "        arr[i], arr[min_index] = arr[min_index], arr[i]"
  ];

  const MERGE_CODE = [
    "def merge_sort(arr: list) -> list:",
    "    if len(arr) < 2:",
    "        return arr",
    "    mid = len(arr) // 2",
    "    left = merge_sort(arr[:mid])",
    "    right = merge_sort(arr[mid:])",
    "    l, r, k = 0, 0, 0",
    "    len_left = len(left)",
    "    len_right = len(right)",
    "    aux = [None] * len(arr)",
    "    while l < len_left and r < len_right:",
    "        if left[l] <= right[r]:",
    "            aux[k] = left[l]",
    "            l += 1",
    "        else:",
    "            aux[k] = right[r]",
    "            r += 1",
    "        k += 1",
    "    while l < len_left:",
    "        aux[k] = left[l]",
    "        k += 1",
    "        l += 1",
    "    while r < len_right:",
    "        aux[k] = right[r]",
    "        k += 1",
    "        r += 1",
    "    return aux"
  ];

  // =========================================================================
  // Step Trace Builders
  // =========================================================================

  function buildBubbleSteps(initial) {
    const arr = initial.slice();
    const n = arr.length;
    const sorted = new Set();
    let comparisons = 0;
    const steps = [
      {
        arr: arr.slice(),
        line: null,
        comparisons: 0,
        comparing: [],
        swapping: [],
        sorted: [],
        message: "Початковий стан масиву. Натисніть «Далі», щоб почати бульбашкове сортування."
      }
    ];

    for (let j = 1; j < n; j++) {
      for (let i = 0; i < n - j; i++) {
        comparisons++;
        const willSwap = arr[i] > arr[i + 1];
        steps.push({
          arr: arr.slice(),
          line: 5,
          comparisons,
          comparing: [i, i + 1],
          swapping: [],
          sorted: Array.from(sorted),
          message: willSwap
            ? `Прохід j=${j}: порівнюємо arr[${i}] (${arr[i]}) > arr[${i + 1}] (${arr[i + 1]}) — потрібен обмін.`
            : `Прохід j=${j}: порівнюємо arr[${i}] (${arr[i]}) ≤ arr[${i + 1}] (${arr[i + 1]}) — порядок правильний.`
        });

        if (willSwap) {
          const tmp = arr[i];
          arr[i] = arr[i + 1];
          arr[i + 1] = tmp;
          steps.push({
            arr: arr.slice(),
            line: 6,
            comparisons,
            comparing: [],
            swapping: [i, i + 1],
            sorted: Array.from(sorted),
            message: `Міняємо місцями елементи на позиціях ${i} та ${i + 1} (${arr[i]} ↔ ${arr[i + 1]}).`
          });
        }
      }
      sorted.add(n - j);
    }

    sorted.add(0);
    steps.push({
      arr: arr.slice(),
      line: null,
      comparisons,
      comparing: [],
      swapping: [],
      sorted: Array.from(sorted),
      message: `Сортування завершено. Виконано порівнянь: ${comparisons}.`
    });

    return steps;
  }

  function buildSelectionSteps(initial) {
    const arr = initial.slice();
    const n = arr.length;
    const sorted = new Set();
    let comparisons = 0;
    const steps = [
      {
        arr: arr.slice(),
        line: null,
        comparisons: 0,
        comparing: [],
        swapping: [],
        pivot: null,
        sorted: [],
        message: "Початковий стан масиву. Натисніть «Далі», щоб почати сортування вибором."
      }
    ];

    for (let i = 0; i < n - 1; i++) {
      let minIndex = i;
      steps.push({
        arr: arr.slice(),
        line: 4,
        comparisons,
        comparing: [],
        swapping: [],
        pivot: minIndex,
        sorted: Array.from(sorted),
        message: `Позиція i=${i}: припускаємо, що мінімум — arr[${minIndex}] (${arr[minIndex]}).`
      });

      for (let j = i + 1; j < n; j++) {
        comparisons++;
        const isSmaller = arr[j] < arr[minIndex];
        steps.push({
          arr: arr.slice(),
          line: 6,
          comparisons,
          comparing: [j],
          swapping: [],
          pivot: minIndex,
          sorted: Array.from(sorted),
          message: isSmaller
            ? `Порівнюємо arr[${j}] (${arr[j]}) < arr[${minIndex}] (${arr[minIndex]}) — знайдено менший елемент.`
            : `Порівнюємо arr[${j}] (${arr[j]}) ≥ arr[${minIndex}] (${arr[minIndex]}) — мінімум без змін.`
        });

        if (isSmaller) {
          minIndex = j;
          steps.push({
            arr: arr.slice(),
            line: 7,
            comparisons,
            comparing: [],
            swapping: [],
            pivot: minIndex,
            sorted: Array.from(sorted),
            message: `Оновлюємо min_index = ${minIndex} (значення ${arr[minIndex]}).`
          });
        }
      }

      const swappedVal = arr[minIndex];
      const tmp = arr[i];
      arr[i] = arr[minIndex];
      arr[minIndex] = tmp;
      sorted.add(i);

      steps.push({
        arr: arr.slice(),
        line: 8,
        comparisons,
        comparing: [],
        swapping: minIndex === i ? [] : [i, minIndex],
        pivot: null,
        sorted: Array.from(sorted),
        message:
          minIndex === i
            ? `Елемент arr[${i}] (${swappedVal}) вже стоїть на своїй позиції.`
            : `Обмінюємо arr[${i}] та arr[${minIndex}]: мінімум ${swappedVal} переходить на позицію ${i}.`
      });
    }

    sorted.add(n - 1);
    steps.push({
      arr: arr.slice(),
      line: null,
      comparisons,
      comparing: [],
      swapping: [],
      pivot: null,
      sorted: Array.from(sorted),
      message: `Сортування завершено. Виконано порівнянь: ${comparisons}.`
    });

    return steps;
  }

  function buildMergeSteps(initial) {
    const arr = initial.slice();
    const n = arr.length;
    let comparisons = 0;
    const steps = [
      {
        arr: arr.slice(),
        line: null,
        comparisons: 0,
        comparing: [],
        swapping: [],
        sorted: [],
        range: [0, n - 1],
        rightRange: null,
        aux: null,
        auxWrittenIdx: null,
        message: "Початковий стан масиву. Натисніть «Далі», щоб почати сортування злиттям."
      }
    ];

    function mergeSortRec(start, end) {
      const length = end - start + 1;
      if (length < 2) {
        return;
      }

      const mid = start + Math.floor(length / 2);

      steps.push({
        arr: arr.slice(),
        line: 4,
        comparisons,
        comparing: [],
        swapping: [],
        sorted: [],
        range: [start, end],
        rightRange: [mid, end],
        aux: null,
        auxWrittenIdx: null,
        message: `Ділимо підмасив [${start}..${end}] навпіл: ліва частина [${start}..${mid - 1}], права [${mid}..${end}].`
      });

      mergeSortRec(start, mid - 1);
      mergeSortRec(mid, end);

      const left = arr.slice(start, mid);
      const right = arr.slice(mid, end + 1);
      const aux = new Array(length).fill(null);
      let l = 0;
      let r = 0;
      let k = 0;

      while (l < left.length && r < right.length) {
        comparisons++;
        const takeLeft = left[l] <= right[r];
        steps.push({
          arr: arr.slice(),
          line: 12,
          comparisons,
          comparing: [start + l, mid + r],
          swapping: [],
          sorted: [],
          range: [start, end],
          rightRange: [mid, end],
          aux: aux.slice(),
          auxWrittenIdx: null,
          message: takeLeft
            ? `Злиття [${start}..${end}]: порівнюємо left[${l}] (${left[l]}) ≤ right[${r}] (${right[r]}) — обираємо ${left[l]}.`
            : `Злиття [${start}..${end}]: порівнюємо left[${l}] (${left[l]}) > right[${r}] (${right[r]}) — обираємо ${right[r]}.`
        });

        if (takeLeft) {
          aux[k] = left[l];
          steps.push({
            arr: arr.slice(),
            line: 13,
            comparisons,
            comparing: [],
            swapping: [],
            sorted: [],
            range: [start, end],
            rightRange: [mid, end],
            aux: aux.slice(),
            auxWrittenIdx: k,
            message: `Записуємо aux[${k}] = ${left[l]} із лівої частини.`
          });
          l++;
        } else {
          aux[k] = right[r];
          steps.push({
            arr: arr.slice(),
            line: 16,
            comparisons,
            comparing: [],
            swapping: [],
            sorted: [],
            range: [start, end],
            rightRange: [mid, end],
            aux: aux.slice(),
            auxWrittenIdx: k,
            message: `Записуємо aux[${k}] = ${right[r]} із правої частини.`
          });
          r++;
        }
        k++;
      }

      while (l < left.length) {
        aux[k] = left[l];
        steps.push({
          arr: arr.slice(),
          line: 20,
          comparisons,
          comparing: [],
          swapping: [],
          sorted: [],
          range: [start, end],
          rightRange: [mid, end],
          aux: aux.slice(),
          auxWrittenIdx: k,
          message: `Додаємо залишок із лівої частини: aux[${k}] = ${left[l]}.`
        });
        l++;
        k++;
      }

      while (r < right.length) {
        aux[k] = right[r];
        steps.push({
          arr: arr.slice(),
          line: 24,
          comparisons,
          comparing: [],
          swapping: [],
          sorted: [],
          range: [start, end],
          rightRange: [mid, end],
          aux: aux.slice(),
          auxWrittenIdx: k,
          message: `Додаємо залишок із правої частини: aux[${k}] = ${right[r]}.`
        });
        r++;
        k++;
      }

      for (let idx = 0; idx < length; idx++) {
        arr[start + idx] = aux[idx];
      }

      const isFinal = start === 0 && end === n - 1;
      const mergedIndices = [];
      for (let idx = start; idx <= end; idx++) mergedIndices.push(idx);

      steps.push({
        arr: arr.slice(),
        line: 27,
        comparisons,
        comparing: [],
        swapping: [],
        sorted: mergedIndices,
        range: [start, end],
        rightRange: null,
        aux: aux.slice(),
        auxWrittenIdx: null,
        message: isFinal
          ? `Повертаємо відсортований масив aux. Сортування завершено (порівнянь: ${comparisons}).`
          : `Повертаємо злитий підмасив [${start}..${end}]: [${aux.join(", ")}].`
      });
    }

    mergeSortRec(0, n - 1);
    return steps;
  }

  function buildQuickSteps(initial) {
    const arr = initial.slice();
    const n = arr.length;
    const sorted = new Set();
    let comparisons = 0;
    const steps = [
      {
        arr: arr.slice(),
        line: null,
        comparisons: 0,
        comparing: [],
        swapping: [],
        pivot: null,
        sorted: [],
        range: [0, n - 1],
        message: "Початковий стан масиву. Натисніть «Далі», щоб почати швидке сортування."
      }
    ];

    function quickSortRec(lo, hi) {
      if (lo > hi) return;
      if (lo === hi) {
        sorted.add(lo);
        steps.push({
          arr: arr.slice(),
          line: null,
          comparisons,
          comparing: [],
          swapping: [],
          pivot: null,
          sorted: Array.from(sorted),
          range: [lo, hi],
          message: `Підмасив із одного елемента arr[${lo}] (${arr[lo]}) уже впорядкований.`
        });
        return;
      }

      const pivotVal = arr[hi];
      steps.push({
        arr: arr.slice(),
        line: null,
        comparisons,
        comparing: [],
        swapping: [],
        pivot: hi,
        sorted: Array.from(sorted),
        range: [lo, hi],
        message: `Підмасив [${lo}..${hi}]: обираємо опорний елемент (pivot) arr[${hi}] = ${pivotVal}.`
      });

      let i = lo;
      for (let j = lo; j < hi; j++) {
        comparisons++;
        const isLess = arr[j] < pivotVal;
        steps.push({
          arr: arr.slice(),
          line: null,
          comparisons,
          comparing: [j],
          swapping: [],
          pivot: hi,
          sorted: Array.from(sorted),
          range: [lo, hi],
          message: isLess
            ? `Порівнюємо arr[${j}] (${arr[j]}) < pivot (${pivotVal}) — переносимо в ліву частину.`
            : `Порівнюємо arr[${j}] (${arr[j]}) ≥ pivot (${pivotVal}) — залишаємо в правій частині.`
        });

        if (isLess) {
          if (i !== j) {
            const tmp = arr[i];
            arr[i] = arr[j];
            arr[j] = tmp;
            steps.push({
              arr: arr.slice(),
              line: null,
              comparisons,
              comparing: [],
              swapping: [i, j],
              pivot: hi,
              sorted: Array.from(sorted),
              range: [lo, hi],
              message: `Обмінюємо arr[${i}] та arr[${j}] (${arr[i]} ↔ ${arr[j]}).`
            });
          }
          i++;
        }
      }

      if (i !== hi) {
        const tmp = arr[i];
        arr[i] = arr[hi];
        arr[hi] = tmp;
      }
      sorted.add(i);

      steps.push({
        arr: arr.slice(),
        line: null,
        comparisons,
        comparing: [],
        swapping: i === hi ? [] : [i, hi],
        pivot: null,
        sorted: Array.from(sorted),
        range: [lo, hi],
        message: `Опорний елемент ${pivotVal} стає на свою остаточну позицію ${i}.`
      });

      quickSortRec(lo, i - 1);
      quickSortRec(i + 1, hi);
    }

    quickSortRec(0, n - 1);

    steps.push({
      arr: arr.slice(),
      line: null,
      comparisons,
      comparing: [],
      swapping: [],
      pivot: null,
      sorted: Array.from({ length: n }, (_, idx) => idx),
      range: [0, n - 1],
      message: `Швидке сортування завершено. Виконано порівнянь: ${comparisons}.`
    });

    return steps;
  }

  // =========================================================================
  // Widget Configurations
  // =========================================================================
  const ALGO_CONFIGS = {
    bubble: {
      code: BUBBLE_CODE,
      buildSteps: buildBubbleSteps,
      legend: [
        { label: "Порівняння", color: "var(--series-4)" },
        { label: "Обмін", color: "var(--series-6)" },
        { label: "Відсортовано", color: "var(--series-2)" }
      ]
    },
    selection: {
      code: SELECTION_CODE,
      buildSteps: buildSelectionSteps,
      legend: [
        { label: "Поточний мінімум", color: "var(--series-7)" },
        { label: "Порівняння", color: "var(--series-4)" },
        { label: "Обмін", color: "var(--series-6)" },
        { label: "Відсортовано", color: "var(--series-2)" }
      ]
    },
    merge: {
      code: MERGE_CODE,
      buildSteps: buildMergeSteps,
      hasAux: true,
      legend: [
        { label: "Ліва частина", color: "var(--series-1)" },
        { label: "Права частина", color: "var(--series-3)" },
        { label: "Порівняння", color: "var(--series-4)" },
        { label: "Злито / відсортовано", color: "var(--series-2)" }
      ]
    },
    quick: {
      code: null, // За умовою для швидкого сортування код не показуємо
      buildSteps: buildQuickSteps,
      legend: [
        { label: "Опорний (pivot)", color: "var(--series-7)" },
        { label: "Порівняння", color: "var(--series-4)" },
        { label: "Обмін", color: "var(--series-6)" },
        { label: "Остаточна позиція", color: "var(--series-2)" }
      ]
    }
  };

  // =========================================================================
  // Mount Interactive Stepper Widget
  // =========================================================================
  function mountAlgorithmWidget(container, algoKey) {
    const config = ALGO_CONFIGS[algoKey];
    let currentArray = DEFAULT_ARRAY.slice();
    let steps = config.buildSteps(currentArray);
    let stepIndex = 0;

    // 1. Visualization Box
    const vizBox = document.createElement("div");
    vizBox.className = "viz-box";

    const statusBar = document.createElement("div");
    statusBar.className = "viz-status-bar";

    const messageEl = document.createElement("p");
    messageEl.className = "viz-message";

    const metricsEl = document.createElement("div");
    metricsEl.className = "viz-metrics";

    const compPill = document.createElement("span");
    compPill.className = "metric-pill";
    compPill.innerHTML = `<span class="metric-pill-label">Порівнянь:</span> <span class="comp-count">0</span>`;
    const compCountEl = compPill.querySelector(".comp-count");

    metricsEl.appendChild(compPill);
    statusBar.appendChild(messageEl);
    statusBar.appendChild(metricsEl);

    const barsStage = document.createElement("div");
    barsStage.className = "bars-stage";

    let auxStrip = null;
    if (config.hasAux) {
      auxStrip = document.createElement("div");
      auxStrip.className = "aux-strip";
    }

    const legendEl = document.createElement("div");
    legendEl.className = "viz-legend";
    for (const item of config.legend) {
      const span = document.createElement("span");
      span.className = "viz-legend-item";
      span.innerHTML = `<span class="viz-swatch" style="background-color: ${item.color}"></span>${item.label}`;
      legendEl.appendChild(span);
    }

    vizBox.appendChild(statusBar);
    vizBox.appendChild(barsStage);
    if (auxStrip) vizBox.appendChild(auxStrip);
    vizBox.appendChild(legendEl);
    container.appendChild(vizBox);

    // 2. Controls Bar (directly below the visualization)
    const controlsBar = document.createElement("div");
    controlsBar.className = "step-controls";

    const buttonsWrap = document.createElement("div");
    buttonsWrap.className = "step-buttons";

    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "btn-academic btn-primary";
    nextBtn.textContent = "Далі →";

    const resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "btn-academic btn-secondary";
    resetBtn.textContent = "Скинути";

    const shuffleBtn = document.createElement("button");
    shuffleBtn.type = "button";
    shuffleBtn.className = "btn-academic btn-secondary";
    shuffleBtn.textContent = "Новий масив";

    buttonsWrap.appendChild(nextBtn);
    buttonsWrap.appendChild(resetBtn);
    buttonsWrap.appendChild(shuffleBtn);

    const progressEl = document.createElement("span");
    progressEl.className = "step-progress";

    controlsBar.appendChild(buttonsWrap);
    controlsBar.appendChild(progressEl);
    container.appendChild(controlsBar);

    // 3. Python Code Viewer (omitted for Quick Sort)
    const codeLineEls = new Map();
    if (config.code) {
      const codeViewer = document.createElement("div");
      codeViewer.className = "code-viewer";
      codeViewer.setAttribute("role", "region");
      codeViewer.setAttribute("aria-label", "Реалізація алгоритму мовою Python");

      config.code.forEach((lineText, idx) => {
        const lineNum = idx + 1;
        const row = document.createElement("div");
        row.className = "code-line";

        const numSpan = document.createElement("span");
        numSpan.className = "code-line-num";
        numSpan.textContent = String(lineNum);

        const textSpan = document.createElement("span");
        textSpan.textContent = lineText;

        row.appendChild(numSpan);
        row.appendChild(textSpan);
        codeViewer.appendChild(row);
        codeLineEls.set(lineNum, row);
      });

      container.appendChild(codeViewer);
    }

    // Render current step
    function render() {
      const step = steps[stepIndex];
      const maxVal = Math.max(...step.arr, 1);

      // Update status & comparison counter
      messageEl.textContent = step.message;
      compCountEl.textContent = String(step.comparisons);
      progressEl.textContent = `Крок ${stepIndex} / ${steps.length - 1}`;
      nextBtn.disabled = stepIndex >= steps.length - 1;
      resetBtn.disabled = stepIndex === 0;

      // Render bars
      barsStage.innerHTML = "";
      const sortedSet = new Set(step.sorted || []);
      const comparingSet = new Set(step.comparing || []);
      const swappingSet = new Set(step.swapping || []);
      const range = step.range || null;
      const rightRange = step.rightRange || null;

      step.arr.forEach((val, idx) => {
        const col = document.createElement("div");
        col.className = "bar-col";

        if (range && (idx < range[0] || idx > range[1])) {
          col.classList.add("is-inactive");
        }
        if (rightRange && idx >= rightRange[0] && idx <= rightRange[1]) {
          col.classList.add("is-right-half");
        }
        if (sortedSet.has(idx)) {
          col.classList.add("is-sorted");
        }
        if (step.pivot === idx) {
          col.classList.add("is-pivot");
        }
        if (comparingSet.has(idx)) {
          col.classList.add("is-comparing");
        }
        if (swappingSet.has(idx)) {
          col.classList.add("is-swapping");
        }

        const trackEl = document.createElement("div");
        trackEl.className = "bar-track";

        const valEl = document.createElement("span");
        valEl.className = "bar-val";
        valEl.textContent = String(val);

        const fillEl = document.createElement("div");
        fillEl.className = "bar-fill";
        const pct = Math.max(12, Math.round((val / maxVal) * 82));
        fillEl.style.height = `${pct}%`;

        const idxEl = document.createElement("span");
        idxEl.className = "bar-idx";
        idxEl.textContent = String(idx);

        trackEl.appendChild(valEl);
        trackEl.appendChild(fillEl);
        col.appendChild(trackEl);
        col.appendChild(idxEl);
        barsStage.appendChild(col);
      });

      // Render auxiliary array for Merge Sort
      if (auxStrip) {
        auxStrip.innerHTML = "";
        const label = document.createElement("span");
        label.textContent = "aux:";
        auxStrip.appendChild(label);

        if (step.aux) {
          step.aux.forEach((v, i) => {
            const cell = document.createElement("span");
            cell.className = "aux-cell";
            if (v === null) {
              cell.classList.add("is-empty");
              cell.textContent = "·";
            } else {
              cell.textContent = String(v);
            }
            if (step.auxWrittenIdx === i) {
              cell.classList.add("is-just-written");
            }
            auxStrip.appendChild(cell);
          });
        } else {
          const emptyNote = document.createElement("span");
          emptyNote.className = "aux-cell is-empty";
          emptyNote.textContent = "очікування злиття";
          auxStrip.appendChild(emptyNote);
        }
      }

      // Highlight active Python code line
      for (const [lineNum, el] of codeLineEls.entries()) {
        el.classList.toggle("is-active", step.line === lineNum);
      }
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
      currentArray = generateRandomArray(8);
      steps = config.buildSteps(currentArray);
      stepIndex = 0;
      render();
    });

    render();
  }

  // =========================================================================
  // Init
  // =========================================================================
  function init() {
    initTheme();
    document.querySelectorAll(".algo-mount").forEach((mountEl) => {
      const key = mountEl.dataset.algo;
      if (ALGO_CONFIGS[key]) {
        mountAlgorithmWidget(mountEl, key);
      }
    });
  }

  init();
})();
