/* Shared header behavior: highlight active nav link, show progress badge. */
(function () {
  document.addEventListener("DOMContentLoaded", () => {
    const page = document.body.dataset.page;
    document.querySelectorAll("nav.links a").forEach((a) => {
      if (a.dataset.page === page) a.classList.add("active");
    });

    const badge = document.getElementById("progress-badge");
    if (badge && typeof Storage !== "undefined") {
      const { quizAttempted, sandboxCount } = Storage.overallProgress();
      const parts = [];
      parts.push(`${quizAttempted} quiz answers`);
      parts.push(`${sandboxCount}/${typeof SANDBOX_TASKS !== "undefined" ? SANDBOX_TASKS.length : "?"} sandbox tasks`);
      badge.textContent = parts.join(" · ");
    }
  });
})();
