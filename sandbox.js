(function () {
  const COLS = 8; // A - H
  const ROWS = 12; // 1 - 12

  const taskListEl = document.getElementById("task-list");
  const taskPanelEl = document.getElementById("task-panel");
  const checksBoxEl = document.getElementById("checks-box");
  const sheetEl = document.getElementById("sheet");
  const checkBtn = document.getElementById("check-btn");
  const resetTaskBtn = document.getElementById("reset-task-btn");

  let currentTask = null;
  let cells = {}; // cellId -> raw string
  let focusedCell = null;

  function buildGridSkeleton() {
    sheetEl.innerHTML = "";
    const thead = document.createElement("thead");
    const headRow = document.createElement("tr");
    headRow.appendChild(document.createElement("th")).classList.add("rownum");
    for (let c = 0; c < COLS; c++) {
      const th = document.createElement("th");
      th.textContent = FormulaEngine.indexToColLetters(c);
      headRow.appendChild(th);
    }
    thead.appendChild(headRow);
    sheetEl.appendChild(thead);

    const tbody = document.createElement("tbody");
    for (let r = 0; r < ROWS; r++) {
      const tr = document.createElement("tr");
      const rowHead = document.createElement("td");
      rowHead.className = "rowhead";
      rowHead.textContent = r + 1;
      tr.appendChild(rowHead);
      for (let c = 0; c < COLS; c++) {
        const id = FormulaEngine.cellIdOf(c, r);
        const td = document.createElement("td");
        const input = document.createElement("input");
        input.dataset.cell = id;
        input.addEventListener("focus", onFocus);
        input.addEventListener("blur", onBlur);
        input.addEventListener("input", onInput);
        td.appendChild(input);
        tr.appendChild(td);
      }
      tbody.appendChild(tr);
    }
    sheetEl.appendChild(tbody);
  }

  function onFocus(e) {
    const id = e.target.dataset.cell;
    focusedCell = id;
    e.target.value = cells[id] || "";
    e.target.classList.remove("error");
  }

  function onBlur(e) {
    focusedCell = null;
    recompute();
  }

  function onInput(e) {
    const id = e.target.dataset.cell;
    cells[id] = e.target.value;
    recompute();
  }

  function recompute() {
    let results = {};
    try {
      results = FormulaEngine.evaluateGrid(cells);
    } catch (e) {
      results = {};
    }
    document.querySelectorAll("#sheet input").forEach((input) => {
      const id = input.dataset.cell;
      if (id === focusedCell) return; // leave the cell being typed in alone
      const r = results[id];
      if (!r) {
        input.value = cells[id] || "";
        input.classList.remove("error");
        return;
      }
      input.value = r.display;
      input.classList.toggle("error", !!r.error);
    });
    return results;
  }

  function renderTaskList() {
    taskListEl.innerHTML = "";
    const done = Storage.getSandboxDone();
    SANDBOX_TASKS.forEach((task) => {
      const btn = document.createElement("button");
      btn.className = "task-item" + (done[task.id] ? " done" : "") + (currentTask && currentTask.id === task.id ? " active" : "");
      btn.innerHTML = `<span class="dot"></span><span>${task.title}</span>`;
      btn.addEventListener("click", () => loadTask(task));
      taskListEl.appendChild(btn);
    });
  }

  function loadTask(task) {
    currentTask = task;
    cells = Object.assign({}, task.initial);
    focusedCell = null;
    buildGridSkeleton();
    recompute();
    renderTaskList();
    taskPanelEl.innerHTML = `
      <span class="question-domain-tag">${domainName(task.domain)}</span>
      <h3>${task.title}</h3>
      <p>${task.instructions}</p>
    `;
    checksBoxEl.innerHTML = "";
  }

  function checkWork() {
    if (!currentTask) return;
    const results = recompute();
    let allPass = true;
    checksBoxEl.innerHTML = "";
    currentTask.checks.forEach((check) => {
      const r = results[check.cell];
      const value = r ? r.value : "";
      let pass;
      if (typeof check.expect === "number") {
        const tol = check.tolerance !== undefined ? check.tolerance : 0.001;
        pass = typeof value === "number" && Math.abs(value - check.expect) <= tol;
      } else {
        pass = String(value).trim().toLowerCase() === String(check.expect).trim().toLowerCase();
      }
      if (!pass) allPass = false;
      const row = document.createElement("div");
      row.className = "check-row " + (pass ? "pass" : "fail");
      row.textContent = (pass ? "✓ " : "✗ ") + check.label;
      checksBoxEl.appendChild(row);
    });
    if (allPass) {
      Storage.recordSandboxComplete(currentTask.id);
      renderTaskList();
      const badge = document.getElementById("progress-badge");
      if (badge) {
        const { quizAttempted, sandboxCount } = Storage.overallProgress();
        badge.textContent = `${quizAttempted} quiz answers · ${sandboxCount}/${SANDBOX_TASKS.length} sandbox tasks`;
      }
    }
  }

  checkBtn.addEventListener("click", checkWork);
  resetTaskBtn.addEventListener("click", () => {
    if (currentTask) loadTask(currentTask);
  });

  buildGridSkeleton();
  renderTaskList();
  taskPanelEl.innerHTML = `<p>Select a task on the left to get started.</p>`;

  if (SANDBOX_TASKS.length) loadTask(SANDBOX_TASKS[0]);
})();
