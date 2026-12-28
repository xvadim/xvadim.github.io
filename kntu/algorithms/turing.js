(function () {
  "use strict";

  // =========================================================================
  // Turing Machine Visualizer — Unary Addition: 2 + 3 = 5
  // =========================================================================
  const BLANK = "□";
  const INITIAL_TAPE = [BLANK, "1", "1", "+", "1", "1", "1", BLANK, BLANK];
  const INITIAL_HEAD = 1;
  const INITIAL_STATE = "q0";

  const STATE_LABELS = {
    q0: "q₀",
    q1: "q₁",
    q2: "q₂",
    H: "H"
  };

  // Transition table: δ(state, symbol) = { write, move, nextState, desc }
  const TRANSITIONS = {
    "q0:1": {
      write: "1",
      move: 1,
      nextState: "q0",
      moveLabel: "R",
      desc: "Читаємо «1» у стані q₀ — залишаємо «1» і рухаємося праворуч у пошуках «+»."
    },
    "q0:+": {
      write: "1",
      move: 1,
      nextState: "q1",
      moveLabel: "R",
      desc: "Знайдено «+»! Замінюємо «+» на «1», рухаємося праворуч і переходимо у стан q₁."
    },
    "q1:1": {
      write: "1",
      move: 1,
      nextState: "q1",
      moveLabel: "R",
      desc: "Читаємо «1» у стані q₁ — залишаємо «1» і йдемо праворуч до кінця числа."
    },
    "q1:□": {
      write: BLANK,
      move: -1,
      nextState: "q2",
      moveLabel: "L",
      desc: "Дійшли до порожньої комірки «□» — повертаємося на одну комірку ліворуч у стан q₂."
    },
    "q2:1": {
      write: BLANK,
      move: 0,
      nextState: "H",
      moveLabel: "S",
      desc: "У стані q₂ стираємо зайву «1» (замінюємо на «□») і зупиняємо машину (H)."
    }
  };

  const tapeEl = document.getElementById("tm-tape");
  const messageEl = document.getElementById("tm-message");
  const stateEl = document.getElementById("tm-state");
  const stepsEl = document.getElementById("tm-steps");
  const resultEl = document.getElementById("tm-result");
  const logEl = document.getElementById("tm-log");
  const nextBtn = document.getElementById("tm-next");
  const autoBtn = document.getElementById("tm-auto");
  const resetBtn = document.getElementById("tm-reset");
  const speedSelect = document.getElementById("tm-speed");
  const progressEl = document.getElementById("tm-progress");
  const ruleCells = document.querySelectorAll(".tm-table td[data-rule]");

  function buildTrace() {
    const tape = INITIAL_TAPE.slice();
    let head = INITIAL_HEAD;
    let state = INITIAL_STATE;
    const log = [];
    const trace = [];

    trace.push({
      tape: tape.slice(),
      head,
      state,
      ticks: 0,
      activeRule: null,
      changedIndex: null,
      done: false,
      log: [],
      message:
        "Початковий стан: на стрічці записано 11+111 (2 + 3). Натисніть «Далі →» або «▶ Авто»."
    });

    let ticks = 0;
    while (state !== "H" && ticks < 40) {
      const symbol = tape[head];
      const ruleKey = `${state}:${symbol}`;
      const rule = TRANSITIONS[ruleKey];
      if (!rule) break;

      const changedIndex = rule.write !== symbol ? head : null;
      const prevStateLabel = STATE_LABELS[state];
      const nextStateLabel = STATE_LABELS[rule.nextState];

      tape[head] = rule.write;
      head += rule.move;
      state = rule.nextState;
      ticks++;

      log.push(
        `δ(${prevStateLabel}, ${symbol}) → (${rule.write}, ${rule.moveLabel}, ${nextStateLabel})`
      );

      const isDone = state === "H";
      trace.push({
        tape: tape.slice(),
        head,
        state,
        ticks,
        activeRule: ruleKey,
        changedIndex,
        done: isDone,
        log: log.slice(),
        message: isDone
          ? `${rule.desc} На стрічці залишилось 5 одиниць (11111) — отже, 2 + 3 = 5.`
          : rule.desc
      });
    }

    return trace;
  }

  const trace = buildTrace();
  let stepIndex = 0;
  let timerId = null;

  function stopAuto() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
    autoBtn.textContent = "▶ Авто";
    autoBtn.setAttribute("aria-pressed", "false");
  }

  function startAuto() {
    if (stepIndex >= trace.length - 1) {
      stepIndex = 0;
      render();
    }
    const interval = Number(speedSelect.value) || 750;
    autoBtn.textContent = "⏸ Пауза";
    autoBtn.setAttribute("aria-pressed", "true");

    timerId = setInterval(() => {
      if (stepIndex < trace.length - 1) {
        stepIndex++;
        render();
      }
      if (stepIndex >= trace.length - 1) {
        stopAuto();
      }
    }, interval);
  }

  function render() {
    const step = trace[stepIndex];
    const onesCount = step.tape.filter((ch) => ch === "1").length;

    messageEl.textContent = step.message;
    stateEl.textContent = STATE_LABELS[step.state] || step.state;
    stepsEl.textContent = String(step.ticks);
    resultEl.textContent = step.done ? `${onesCount}` : "—";
    progressEl.textContent = `Крок ${stepIndex} / ${trace.length - 1}`;

    nextBtn.disabled = step.done;
    resetBtn.disabled = stepIndex === 0 && timerId === null;

    // Render tape cells
    tapeEl.innerHTML = "";
    step.tape.forEach((symbol, idx) => {
      const wrap = document.createElement("div");
      wrap.className = "tm-cell-wrap";

      const headSlot = document.createElement("div");
      headSlot.className = "tm-head-slot";
      if (idx === step.head) {
        const badge = document.createElement("span");
        badge.className = "tm-head-badge" + (step.done ? " is-halt" : "");
        badge.textContent = STATE_LABELS[step.state] || step.state;

        const arrow = document.createElement("span");
        arrow.className = "tm-head-arrow" + (step.done ? " is-halt" : "");

        headSlot.appendChild(badge);
        headSlot.appendChild(arrow);
      }

      const cell = document.createElement("div");
      cell.className = "tm-cell";
      cell.textContent = symbol;

      if (symbol === BLANK) cell.classList.add("is-blank");
      if (symbol === "+") cell.classList.add("is-plus");
      if (step.changedIndex === idx && !step.done) cell.classList.add("is-changed");
      if (step.done && symbol === "1") cell.classList.add("is-result");
      if (idx === step.head) cell.classList.add("is-head");

      const indexLabel = document.createElement("span");
      indexLabel.className = "tm-cell-index";
      indexLabel.textContent = String(idx);

      wrap.appendChild(headSlot);
      wrap.appendChild(cell);
      wrap.appendChild(indexLabel);
      tapeEl.appendChild(wrap);
    });

    // Highlight active rule in transition table
    const nextRuleKey = step.done ? null : `${step.state}:${step.tape[step.head]}`;
    ruleCells.forEach((td) => {
      const rule = td.dataset.rule;
      td.classList.remove("is-active", "is-halt");
      if (step.done && rule === step.activeRule) {
        td.classList.add("is-halt");
      } else if (!step.done && rule === nextRuleKey) {
        td.classList.add("is-active");
      }
    });

    // Update execution log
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
        li.textContent = `${idx + 1}. ${entry}`;
        logEl.appendChild(li);
      });
      logEl.scrollTop = logEl.scrollHeight;
    }
  }

  function init() {
    render();

    nextBtn.addEventListener("click", () => {
      stopAuto();
      if (stepIndex < trace.length - 1) {
        stepIndex++;
        render();
      }
    });

    autoBtn.addEventListener("click", () => {
      if (timerId !== null) {
        stopAuto();
        render();
      } else {
        startAuto();
      }
    });

    resetBtn.addEventListener("click", () => {
      stopAuto();
      stepIndex = 0;
      render();
    });

    speedSelect.addEventListener("change", () => {
      if (timerId !== null) {
        stopAuto();
        startAuto();
      }
    });
  }

  init();
})();
