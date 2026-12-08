/* localStorage-backed progress tracking, namespaced under "mos_". */

const Storage = (() => {
  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }
  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* storage unavailable (private mode etc.) — fail silently */
    }
  }

  const QUIZ_KEY = "mos_quiz_stats"; // { [domainId]: { attempted: n, correct: n } }
  const SANDBOX_KEY = "mos_sandbox_done"; // { [taskId]: true }
  const EXAM_KEY = "mos_exam_history"; // [ { date, score, total } ]

  function recordQuizAnswer(domainId, correct) {
    const stats = read(QUIZ_KEY, {});
    if (!stats[domainId]) stats[domainId] = { attempted: 0, correct: 0 };
    stats[domainId].attempted += 1;
    if (correct) stats[domainId].correct += 1;
    write(QUIZ_KEY, stats);
  }

  function getQuizStats() {
    return read(QUIZ_KEY, {});
  }

  function getDomainAccuracy(domainId) {
    const stats = read(QUIZ_KEY, {});
    const s = stats[domainId];
    if (!s || s.attempted === 0) return null;
    return Math.round((s.correct / s.attempted) * 100);
  }

  function recordSandboxComplete(taskId) {
    const done = read(SANDBOX_KEY, {});
    done[taskId] = true;
    write(SANDBOX_KEY, done);
  }

  function getSandboxDone() {
    return read(SANDBOX_KEY, {});
  }

  function isSandboxComplete(taskId) {
    const done = read(SANDBOX_KEY, {});
    return !!done[taskId];
  }

  function recordExamResult(score, total) {
    const history = read(EXAM_KEY, []);
    history.unshift({ date: new Date().toISOString(), score, total });
    write(EXAM_KEY, history.slice(0, 10));
  }

  function getExamHistory() {
    return read(EXAM_KEY, []);
  }

  function overallProgress() {
    const quizStats = read(QUIZ_KEY, {});
    const sandboxDone = read(SANDBOX_KEY, {});
    let quizAttempted = 0;
    Object.values(quizStats).forEach((s) => (quizAttempted += s.attempted));
    const sandboxCount = Object.keys(sandboxDone).length;
    return { quizAttempted, sandboxCount };
  }

  function resetAll() {
    localStorage.removeItem(QUIZ_KEY);
    localStorage.removeItem(SANDBOX_KEY);
    localStorage.removeItem(EXAM_KEY);
  }

  return {
    recordQuizAnswer,
    getQuizStats,
    getDomainAccuracy,
    recordSandboxComplete,
    getSandboxDone,
    isSandboxComplete,
    recordExamResult,
    getExamHistory,
    overallProgress,
    resetAll,
  };
})();
