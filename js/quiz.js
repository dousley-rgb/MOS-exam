(function () {
  const domainSelect = document.getElementById("domain-select");
  const startBtn = document.getElementById("start-btn");
  const quizArea = document.getElementById("quiz-area");

  domainSelect.innerHTML =
    `<option value="all">All domains (mixed)</option>` +
    DOMAINS.map((d) => `<option value="${d.id}">${d.name}</option>`).join("");

  const params = new URLSearchParams(location.search);
  const presetDomain = params.get("domain");
  if (presetDomain && DOMAINS.some((d) => d.id === presetDomain)) {
    domainSelect.value = presetDomain;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  let session = null;

  function startQuiz() {
    const domain = domainSelect.value;
    const pool = domain === "all" ? QUIZ_QUESTIONS : QUIZ_QUESTIONS.filter((q) => q.domain === domain);
    session = {
      questions: shuffle(pool),
      index: 0,
      score: 0,
      answered: false,
    };
    renderQuestion();
  }

  function renderQuestion() {
    const q = session.questions[session.index];
    if (!q) return renderScore();

    quizArea.innerHTML = `
      <div class="quiz-header">
        <span class="quiz-progress-text">Question ${session.index + 1} of ${session.questions.length}</span>
        <span class="quiz-progress-text">Score: ${session.score}</span>
      </div>
      <div class="card">
        <span class="question-domain-tag">${domainName(q.domain)}</span>
        <p class="question-text">${q.q}</p>
        <div class="options" id="options"></div>
        <div id="feedback"></div>
        <div class="quiz-footer">
          <span></span>
          <button class="btn-primary" id="next-btn" style="display:none;">Next question →</button>
        </div>
      </div>
    `;

    const optionsWrap = document.getElementById("options");
    q.options.forEach((opt, i) => {
      const btn = document.createElement("button");
      btn.className = "option";
      btn.textContent = opt;
      btn.addEventListener("click", () => selectAnswer(i));
      optionsWrap.appendChild(btn);
    });

    session.answered = false;
  }

  function selectAnswer(i) {
    if (session.answered) return;
    session.answered = true;
    const q = session.questions[session.index];
    const correct = i === q.correct;
    if (correct) session.score++;
    Storage.recordQuizAnswer(q.domain, correct);

    const optionButtons = document.querySelectorAll("#options .option");
    optionButtons.forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === q.correct) btn.classList.add("correct");
      else if (idx === i) btn.classList.add("incorrect");
    });

    const feedback = document.getElementById("feedback");
    feedback.innerHTML = `
      <div class="feedback-box ${correct ? "correct" : "incorrect"}">
        <strong>${correct ? "Correct." : "Not quite."}</strong> ${q.explain}
      </div>
    `;

    document.getElementById("next-btn").style.display = "inline-block";
    document.getElementById("next-btn").addEventListener("click", () => {
      session.index++;
      renderQuestion();
    });

    const badge = document.getElementById("progress-badge");
    if (badge) {
      const { quizAttempted, sandboxCount } = Storage.overallProgress();
      badge.textContent = `${quizAttempted} quiz answers · ${sandboxCount}/${SANDBOX_TASKS.length} sandbox tasks`;
    }
  }

  function renderScore() {
    const pct = session.questions.length ? Math.round((session.score / session.questions.length) * 100) : 0;
    quizArea.innerHTML = `
      <div class="card score-screen">
        <p>Quiz complete</p>
        <div class="big-score">${session.score} / ${session.questions.length}</div>
        <p>${pct}% correct</p>
        <div class="toolbar" style="justify-content:center;">
          <button class="btn-primary" id="retry-btn">Try again</button>
          <a class="btn-secondary" href="index.html" style="display:inline-flex;align-items:center;">Back to home</a>
        </div>
      </div>
    `;
    document.getElementById("retry-btn").addEventListener("click", startQuiz);
  }

  startBtn.addEventListener("click", startQuiz);

  if (presetDomain) startQuiz();
  else {
    quizArea.innerHTML = `<div class="empty-note">Choose a domain above and click Start.</div>`;
  }
})();
