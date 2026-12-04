(function () {
  "use strict";

  // Exact 9x9 maze from Lecture 12 (Fig. 12.1 / 12.2)
  // 0 = wall, 1 = free, 2 = start S (3,3), 3 = finish F (7,7)
  const LECTURE_MAZE = [
    [0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 1, 1, 1, 1, 1, 1, 1, 0],
    [0, 1, 0, 1, 0, 1, 0, 1, 0],
    [0, 1, 1, 2, 0, 1, 1, 1, 0],
    [0, 1, 0, 0, 0, 0, 0, 1, 0],
    [0, 1, 1, 1, 0, 1, 1, 1, 0],
    [0, 0, 0, 1, 0, 0, 0, 1, 0],
    [0, 1, 1, 1, 1, 1, 0, 3, 0],
    [0, 0, 0, 0, 0, 0, 0, 0, 0]
  ];

  const START = [3, 3];
  const END = [7, 7];
  const DI = [0, -1, 0, 1];
  const DJ = [-1, 0, 1, 0];
  const DIR_NAMES = ["ліворуч", "угору", "праворуч", "униз"];

  function cloneMatrix(mat) {
    return mat.map((row) => row.slice());
  }

  function cellKey(r, c) {
    return `${r},${c}`;
  }

  // =========================================================================
  // Theme Switcher (shared with lecture-02.html and lecture-03.html)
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
  // Python Code from Lecture 12
  // =========================================================================
  const WAVE_CODE = [
    "from queue import Queue",
    "di = [0, -1, 0, 1]  # Зміщення по рядках",
    "dj = [-1, 0, 1, 0]  # Зміщення по стовпчиках",
    "def wave(maze, start):",
    "    n = len(maze)",
    "    m = len(maze[0])",
    "    wave_matrix = [[-1] * m for _ in range(n)]",
    "    q = Queue()",
    "    q.put(start)",
    "    wave_matrix[start[0]][start[1]] = 0",
    "    while not q.empty():",
    "        current = q.get()",
    "        i, j = current[0], current[1]",
    "        for k in range(len(dj)):",
    "            i1 = i + di[k]",
    "            j1 = j + dj[k]",
    "            if wave_matrix[i1][j1] == -1 and maze[i1][j1] != 0:",
    "                q.put((i1, j1))",
    "                wave_matrix[i1][j1] = wave_matrix[i][j] + 1",
    "    return wave_matrix"
  ];

  const FIND_WAY_CODE = [
    "def find_way(maze, start, end):",
    "    wave_matrix = wave(maze, start)",
    "    n = len(wave_matrix)",
    "    m = len(wave_matrix[0])",
    "    matrix = [[' . '] * m for _ in range(n)]",
    "    matrix[end[0]][end[1]] = ' F '",
    "    current = end",
    "    while True:",
    "        if current == start:",
    "            matrix[current[0]][current[1]] = ' S '",
    "            break",
    "        i, j = current[0], current[1]",
    "        for k in range(len(dj)):",
    "            i1 = i + di[k]",
    "            j1 = j + dj[k]",
    "            if wave_matrix[i1][j1] == wave_matrix[i][j] - 1:",
    "                current = (i1, j1)",
    "                matrix[i1][j1] = ' + '",
    "                break",
    "    return matrix"
  ];

  // =========================================================================
  // Step Builders
  // =========================================================================
  function computeCompletedWaveMatrix() {
    const n = LECTURE_MAZE.length;
    const m = LECTURE_MAZE[0].length;
    const wm = Array.from({ length: n }, () => new Array(m).fill(-1));
    const q = [START.slice()];
    wm[START[0]][START[1]] = 0;
    while (q.length > 0) {
      const [i, j] = q.shift();
      for (let k = 0; k < 4; k++) {
        const i1 = i + DI[k];
        const j1 = j + DJ[k];
        if (wm[i1][j1] === -1 && LECTURE_MAZE[i1][j1] !== 0) {
          wm[i1][j1] = wm[i][j] + 1;
          q.push([i1, j1]);
        }
      }
    }
    return wm;
  }

  function buildWaveSteps() {
    const n = LECTURE_MAZE.length;
    const m = LECTURE_MAZE[0].length;
    const wm = Array.from({ length: n }, () => new Array(m).fill(-1));
    const q = [];
    let checks = 0;
    let visited = 0;

    const steps = [
      {
        waveMatrix: cloneMatrix(wm),
        queue: [],
        current: null,
        checking: null,
        path: [],
        checks: 0,
        secondaryMetric: 0,
        line: 7,
        message: "Хвильова матриця ініціалізована значеннями -1. Натисніть «Далі →», щоб запустити хвилю зі старту S (3, 3)."
      }
    ];

    q.push(START.slice());
    wm[START[0]][START[1]] = 0;
    visited = 1;

    steps.push({
      waveMatrix: cloneMatrix(wm),
      queue: q.map((c) => c.slice()),
      current: START.slice(),
      checking: null,
      path: [],
      checks,
      secondaryMetric: visited,
      line: 10,
      message: "Додаємо старт S (3, 3) у чергу q та встановлюємо wave_matrix[3][3] = 0."
    });

    while (q.length > 0) {
      const current = q.shift();
      const [i, j] = current;
      const dist = wm[i][j];

      steps.push({
        waveMatrix: cloneMatrix(wm),
        queue: q.map((c) => c.slice()),
        current: current.slice(),
        checking: null,
        path: [],
        checks,
        secondaryMetric: visited,
        line: 12,
        message: `Витягуємо з черги поточну клітину (${i}, ${j}) з відстанню ${dist} та перевіряємо її сусідів.`
      });

      for (let k = 0; k < 4; k++) {
        const i1 = i + DI[k];
        const j1 = j + DJ[k];
        checks++;

        if (wm[i1][j1] === -1 && LECTURE_MAZE[i1][j1] !== 0) {
          wm[i1][j1] = dist + 1;
          q.push([i1, j1]);
          visited++;

          steps.push({
            waveMatrix: cloneMatrix(wm),
            queue: q.map((c) => c.slice()),
            current: current.slice(),
            checking: [i1, j1],
            path: [],
            checks,
            secondaryMetric: visited,
            line: 19,
            message: `Сусід ${DIR_NAMES[k]} (${i1}, ${j1}) вільний і невідвіданий: записуємо відстань ${dist + 1} і додаємо у чергу.`
          });
        }
      }
    }

    steps.push({
      waveMatrix: cloneMatrix(wm),
      queue: [],
      current: null,
      checking: null,
      path: [],
      checks,
      secondaryMetric: visited,
      line: 20,
      message: `Черга порожня — хвильову матрицю побудовано! Відстань до фінішу F (7, 7) дорівнює ${wm[END[0]][END[1]]}.`
    });

    return steps;
  }

  function buildPathSteps() {
    const wm = computeCompletedWaveMatrix();
    let checks = 0;
    const path = [END.slice()];

    const steps = [
      {
        waveMatrix: cloneMatrix(wm),
        queue: path.map((c) => c.slice()),
        current: END.slice(),
        checking: null,
        path: path.map((c) => c.slice()),
        checks: 0,
        secondaryMetric: 0,
        line: 7,
        message: `Починаємо відновлення шляху з фінішу F (7, 7), де wave_matrix[7][7] = ${wm[END[0]][END[1]]}.`
      }
    ];

    let current = END.slice();

    while (true) {
      if (current[0] === START[0] && current[1] === START[1]) {
        steps.push({
          waveMatrix: cloneMatrix(wm),
          queue: path.map((c) => c.slice()),
          current: current.slice(),
          checking: null,
          path: path.map((c) => c.slice()),
          checks,
          secondaryMetric: path.length - 1,
          line: 10,
          message: `Досягнуто стартової клітини S (3, 3) — позначаємо її та завершуємо цикл.`
        });
        break;
      }

      const [i, j] = current;
      const targetVal = wm[i][j] - 1;

      for (let k = 0; k < 4; k++) {
        const i1 = i + DI[k];
        const j1 = j + DJ[k];
        checks++;

        if (wm[i1][j1] === targetVal) {
          steps.push({
            waveMatrix: cloneMatrix(wm),
            queue: path.map((c) => c.slice()),
            current: current.slice(),
            checking: [i1, j1],
            path: path.map((c) => c.slice()),
            checks,
            secondaryMetric: path.length - 1,
            line: 16,
            message: `Сусід ${DIR_NAMES[k]} (${i1}, ${j1}) має значення ${wm[i1][j1]} = ${wm[i][j]} − 1 — це наступна клітина шляху.`
          });

          current = [i1, j1];
          path.push(current.slice());

          steps.push({
            waveMatrix: cloneMatrix(wm),
            queue: path.map((c) => c.slice()),
            current: current.slice(),
            checking: null,
            path: path.map((c) => c.slice()),
            checks,
            secondaryMetric: path.length - 1,
            line: 18,
            message: `Переходимо до (${i1}, ${j1}) і позначаємо клітину на маршруті символом '+'.`
          });
          break;
        }
      }
    }

    steps.push({
      waveMatrix: cloneMatrix(wm),
      queue: path.map((c) => c.slice()),
      current: null,
      checking: null,
      path: path.map((c) => c.slice()),
      checks,
      secondaryMetric: path.length - 1,
      line: 20,
      message: `Найкоротший шлях знайдено! Довжина маршруту: ${path.length - 1} кроків (перевірок сусідів: ${checks}).`
    });

    return steps;
  }

  // =========================================================================
  // Widget Configurations
  // =========================================================================
  const CONFIGS = {
    wave: {
      code: WAVE_CODE,
      buildSteps: buildWaveSteps,
      secondaryLabel: "Відвідано:",
      stripLabel: "Черга q:",
      emptyStripText: "порожня",
      legend: [
        { label: "Стіна (0)", color: "#2b323d" },
        { label: "Старт S", color: "var(--series-7)" },
        { label: "Фініш F", color: "var(--series-6)" },
        { label: "Поточна клітина", color: "var(--series-4)" },
        { label: "У черзі", color: "var(--series-3)" },
        { label: "Відвідана", color: "rgba(43, 108, 176, 0.35)" }
      ]
    },
    path: {
      code: FIND_WAY_CODE,
      buildSteps: buildPathSteps,
      secondaryLabel: "Довжина шляху:",
      stripLabel: "Шлях (F → S):",
      emptyStripText: "—",
      legend: [
        { label: "Стіна (0)", color: "#2b323d" },
        { label: "Старт S", color: "var(--series-7)" },
        { label: "Фініш F", color: "var(--series-6)" },
        { label: "Поточна клітина", color: "var(--series-4)" },
        { label: "Знайдений шлях (+)", color: "var(--series-2)" }
      ]
    }
  };

  // =========================================================================
  // Mount Interactive Maze Stepper
  // =========================================================================
  function mountMazeWidget(container, key) {
    const config = CONFIGS[key];
    const steps = config.buildSteps();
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

    const checksPill = document.createElement("span");
    checksPill.className = "metric-pill";
    checksPill.innerHTML = `<span class="metric-pill-label">Перевірок:</span> <span class="val">0</span>`;
    const checksValEl = checksPill.querySelector(".val");

    const secPill = document.createElement("span");
    secPill.className = "metric-pill";
    secPill.innerHTML = `<span class="metric-pill-label">${config.secondaryLabel}</span> <span class="val">0</span>`;
    const secValEl = secPill.querySelector(".val");

    metricsEl.appendChild(checksPill);
    metricsEl.appendChild(secPill);
    statusBar.appendChild(messageEl);
    statusBar.appendChild(metricsEl);

    const stage = document.createElement("div");
    stage.className = "maze-stage";

    const grid = document.createElement("div");
    grid.className = "maze-grid";
    stage.appendChild(grid);

    // Pre-build 9x9 grid with axis labels
    const cellEls = [];
    grid.appendChild(document.createElement("span")); // top-left corner
    for (let c = 0; c < 9; c++) {
      const colLbl = document.createElement("span");
      colLbl.className = "maze-axis-label";
      colLbl.textContent = String(c);
      grid.appendChild(colLbl);
    }

    for (let r = 0; r < 9; r++) {
      const rowLbl = document.createElement("span");
      rowLbl.className = "maze-axis-label";
      rowLbl.textContent = String(r);
      grid.appendChild(rowLbl);

      const rowArr = [];
      for (let c = 0; c < 9; c++) {
        const cell = document.createElement("div");
        cell.className = "maze-cell";
        cell.title = `(${r}, ${c})`;
        grid.appendChild(cell);
        rowArr.push(cell);
      }
      cellEls.push(rowArr);
    }

    const stripEl = document.createElement("div");
    stripEl.className = "queue-strip";

    const legendEl = document.createElement("div");
    legendEl.className = "viz-legend";
    for (const item of config.legend) {
      const span = document.createElement("span");
      span.className = "viz-legend-item";
      span.innerHTML = `<span class="viz-swatch" style="background-color: ${item.color}"></span>${item.label}`;
      legendEl.appendChild(span);
    }

    vizBox.appendChild(statusBar);
    vizBox.appendChild(stage);
    vizBox.appendChild(stripEl);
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

    const finishBtn = document.createElement("button");
    finishBtn.type = "button";
    finishBtn.className = "btn-academic btn-secondary";
    finishBtn.textContent = "Показати результат";

    buttonsWrap.appendChild(nextBtn);
    buttonsWrap.appendChild(resetBtn);
    buttonsWrap.appendChild(finishBtn);

    const progressEl = document.createElement("span");
    progressEl.className = "step-progress";

    controlsBar.appendChild(buttonsWrap);
    controlsBar.appendChild(progressEl);
    container.appendChild(controlsBar);

    // 3. Python Code Viewer
    const codeLineEls = new Map();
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

    // Render step
    function render() {
      const step = steps[stepIndex];
      messageEl.textContent = step.message;
      checksValEl.textContent = String(step.checks);
      secValEl.textContent = String(step.secondaryMetric);
      progressEl.textContent = `Крок ${stepIndex} / ${steps.length - 1}`;

      nextBtn.disabled = stepIndex >= steps.length - 1;
      finishBtn.disabled = stepIndex >= steps.length - 1;
      resetBtn.disabled = stepIndex === 0;

      const queuedSet = new Set(
        key === "wave" ? step.queue.map(([r, c]) => cellKey(r, c)) : []
      );
      const pathSet = new Set(step.path.map(([r, c]) => cellKey(r, c)));
      const curKey = step.current ? cellKey(step.current[0], step.current[1]) : null;
      const chkKey = step.checking ? cellKey(step.checking[0], step.checking[1]) : null;

      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          const el = cellEls[r][c];
          const mazeVal = LECTURE_MAZE[r][c];
          const waveVal = step.waveMatrix[r][c];
          const k = cellKey(r, c);

          el.className = "maze-cell";

          if (mazeVal === 0) {
            el.classList.add("is-wall");
            el.innerHTML = "";
            continue;
          }

          const isStart = r === START[0] && c === START[1];
          const isFinish = r === END[0] && c === END[1];

          if (waveVal === -1) {
            el.classList.add("is-unvisited");
          } else {
            el.classList.add("is-visited");
          }

          if (queuedSet.has(k)) el.classList.add("is-queued");
          if (pathSet.has(k)) el.classList.add("is-path");
          if (isStart) el.classList.add("is-start");
          if (isFinish) el.classList.add("is-finish");
          if (curKey === k) el.classList.add("is-current");
          if (chkKey === k) el.classList.add("is-checking");

          const numText = waveVal === -1 ? "·" : String(waveVal);
          if (isStart) {
            el.innerHTML = `<span class="maze-cell-tag">S</span><span>${numText}</span>`;
          } else if (isFinish) {
            el.innerHTML = `<span class="maze-cell-tag">F</span><span>${numText}</span>`;
          } else {
            el.textContent = numText;
          }
        }
      }

      // Render queue or path strip
      stripEl.innerHTML = "";
      const lbl = document.createElement("span");
      lbl.textContent = config.stripLabel;
      stripEl.appendChild(lbl);

      if (step.queue.length === 0) {
        const emptyChip = document.createElement("span");
        emptyChip.className = "queue-chip is-empty";
        emptyChip.textContent = config.emptyStripText;
        stripEl.appendChild(emptyChip);
      } else {
        step.queue.forEach(([r, c], idx) => {
          const chip = document.createElement("span");
          chip.className = "queue-chip";
          if (idx === 0 && key === "wave") chip.classList.add("is-head");
          chip.textContent = `(${r},${c})`;
          stripEl.appendChild(chip);
        });
      }

      // Highlight active code line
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

    finishBtn.addEventListener("click", () => {
      stepIndex = steps.length - 1;
      render();
    });

    render();
  }

  function init() {
    initTheme();
    document.querySelectorAll(".maze-mount").forEach((el) => {
      const key = el.dataset.algo;
      if (CONFIGS[key]) {
        mountMazeWidget(el, key);
      }
    });
  }

  init();
})();
