(function () {
  const examArea = document.getElementById("exam-area");
  const historyEl = document.getElementById("history");

  const QUESTIONS_PER_DOMAIN = 3;
  const EXAM_SECONDS = 15 * 60;

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function buildQuestionSet() {
    let set = [];
    DOMAINS.forEach((d) => {
      const pool = shuffle(QUIZ_QUESTIONS.filter((q) => q.domain === d.id));
      set = set.concat(pool.slice(0, QUESTIONS_PER_DOMAIN));
    });
    return shuffle(set);
  }

  let exam = null; // { questions, answers, index, secondsLeft, timerId }

  function renderStart() {
    const total = DOMAINS.length * QUESTIONS_PER_DOMAIN;
    examArea.innerHTML = `
      <div class="card">
        <h3 style="margin-top:0;">Ready when you are</h3>
        <p style="color:var(--ink-soft);">${total} questions, evenly drawn across all five domains. You'll have ${EXAM_SECONDS / 60} minutes on the clock, and the exam auto-submits at zero.</p>
        <button class="btn-primary" id="begin-btn">Start mock exam</button>
      </div>
    `;
    document.getElementById("begin-btn").addEventListener("click", startExam);
  }

  function startExam() {
    exam = {
      questions: buildQuestionSet(),
      answers: [],
      index: 0,
      secondsLeft: EXAM_SECONDS,
    };
    exam.timerId = setInterval(tick, 1000);
    renderQuestion();
  }

  function tick() {
    exam.secondsLeft--;
    updateTimerDisplay();
    if (exam.secondsLeft <= 0) {
      finishExam();
    }
  }

  function updateTimerDisplay() {
    const el = document.getElementById("exam-timer");
    if (!el) return;
    const m = Math.floor(exam.secondsLeft / 60);
    const s = exam.secondsLeft % 60;
    el.textContent = `${m}:${String(s).padStart(2, "0")}`;
    el.classList.toggle("low", exam.secondsLeft <= 60);
  }

  function renderQuestion() {
    const q = exam.questions[exam.index];
    const selected = exam.answers[exam.index];
    const isLast = exam.index === exam.questions.length - 1;

    examArea.innerHTML = `
      <div class="quiz-header">
        <span class="quiz-progress-text">Question ${exam.index + 1} of ${exam.questions.length}</span>
        <span class="timer" id="exam-timer"></span>
      </div>
      <div class="card">
        <span class="question-domain-tag">${domainName(q.domain)}</span>
        <p class="question-text">${q.q}</p>
        <div class="options" id="options"></div>
        <div class="quiz-footer">
          <button class="btn-secondary" id="prev-btn" ${exam.index === 0 ? "disabled" : ""}>← Previous</button>
          <button class="btn-primary" id="next-btn">${isLast ? "Finish exam" : "Next question →"}</button>
        </div>
      </div>
    `;
    updateTimerDisplay();

    const optionsWrap = document.getElementById("options");
    q.options.forEach((opt, i) => {
      const btn = document.createElement("button");
      btn.className = "option" + (selected === i ? " selected" : "");
      btn.textContent = opt;
      btn.addEventListener("click", () => {
        exam.answers[exam.index] = i;
        document.querySelectorAll("#options .option").forEach((b, idx) => b.classList.toggle("selected", idx === i));
      });
      optionsWrap.appendChild(btn);
    });

    document.getElementById("prev-btn").addEventListener("click", () => {
      exam.index--;
      renderQuestion();
    });
    document.getElementById("next-btn").addEventListener("click", () => {
      if (isLast) finishExam();
      else {
        exam.index++;
        renderQuestion();
      }
    });
  }

  function finishExam() {
    clearInterval(exam.timerId);
    let score = 0;
    const byDomain = {};
    DOMAINS.forEach((d) => (byDomain[d.id] = { correct: 0, total: 0 }));
    exam.questions.forEach((q, i) => {
      byDomain[q.domain].total++;
      if (exam.answers[i] === q.correct) {
        score++;
        byDomain[q.domain].correct++;
      }
    });
    Storage.recordExamResult(score, exam.questions.length);
    const pct = Math.round((score / exam.questions.length) * 100);

    examArea.innerHTML = `
      <div class="card score-screen">
        <p>Exam finished</p>
        <div class="big-score">${score} / ${exam.questions.length}</div>
        <p>${pct}% correct</p>
        <div class="grid-cards" style="text-align:left;">
          ${DOMAINS.map((d) => {
            const s = byDomain[d.id];
            const dpct = s.total ? Math.round((s.correct / s.total) * 100) : 0;
            return `<div class="card domain-card">
              <h3>${d.short}</h3>
              <p class="meta">${s.correct}/${s.total} correct</p>
              <div class="bar-track"><div class="bar-fill" style="width:${dpct}%"></div></div>
            </div>`;
          }).join("")}
        </div>
        <div class="toolbar" style="justify-content:center;">
          <button class="btn-primary" id="retake-btn">Take another</button>
        </div>
      </div>
    `;
    document.getElementById("retake-btn").addEventListener("click", renderStart);
    renderHistory();

    const badge = document.getElementById("progress-badge");
    if (badge) {
      const { quizAttempted, sandboxCount } = Storage.overallProgress();
      badge.textContent = `${quizAttempted} quiz answers · ${sandboxCount}/${SANDBOX_TASKS.length} sandbox tasks`;
    }
  }

  function renderHistory() {
    const history = Storage.getExamHistory();
    if (!history.length) {
      historyEl.innerHTML = `<div class="empty-note">No exam attempts yet.</div>`;
      return;
    }
    historyEl.innerHTML = `
      <div class="card">
        <table style="width:100%;border-collapse:collapse;font-size:0.88rem;">
          <thead><tr><th style="text-align:left;padding:6px;">Date</th><th style="text-align:left;padding:6px;">Score</th><th style="text-align:left;padding:6px;">Percent</th></tr></thead>
          <tbody>
            ${history.map((h) => {
              const d = new Date(h.date);
              const pct = Math.round((h.score / h.total) * 100);
              return `<tr>
                <td style="padding:6px;border-top:1px solid var(--border);">${d.toLocaleDateString()} ${d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</td>
                <td style="padding:6px;border-top:1px solid var(--border);">${h.score} / ${h.total}</td>
                <td style="padding:6px;border-top:1px solid var(--border);">${pct}%</td>
              </tr>`;
            }).join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  renderStart();
  renderHistory();
})();
