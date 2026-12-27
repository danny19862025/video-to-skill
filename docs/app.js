(() => {
  "use strict";

  // 1. Accessible Tab Groups (Pattern switcher + Agent installer tabs)
  function initTabs(selector) {
    const tablist = document.querySelector(selector);
    if (!tablist) return;
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));

    function activate(tab, focusTab) {
      tabs.forEach((t) => {
        const selected = t === tab;
        t.setAttribute("aria-selected", String(selected));
        t.tabIndex = selected ? 0 : -1;
        const panelId = t.getAttribute("aria-controls");
        const panel = panelId ? document.getElementById(panelId) : null;
        if (panel) panel.hidden = !selected;
      });
      if (focusTab) tab.focus();
    }

    tabs.forEach((tab, idx) => {
      tab.tabIndex = tab.getAttribute("aria-selected") === "true" ? 0 : -1;
      tab.addEventListener("click", () => activate(tab, false));
      tab.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          const next = e.key === "ArrowRight" ? (idx + 1) % tabs.length : (idx - 1 + tabs.length) % tabs.length;
          activate(tabs[next], true);
        }
      });
    });
  }

  initTabs(".segmented");
  initTabs(".examples-tabs");
  initTabs(".agent-tabs");

  // 1b. Interactive 3-second motion clip preview controls
  const clipVideos = Array.from(document.querySelectorAll(".ex-media video"));

  document.querySelectorAll(".ex-media").forEach((box) => {
    const video = box.querySelector("video");
    const btn = box.querySelector(".ex-clip-toggle");
    if (!video || !btn) return;

    function syncBtn() {
      const playing = !video.paused && !video.ended;
      btn.setAttribute("aria-pressed", String(playing));
      btn.textContent = playing ? "Pause 3s clip" : "Play 3s clip";
    }

    function togglePlay() {
      if (video.paused) {
        clipVideos.forEach((other) => {
          if (other !== video && !other.paused) other.pause();
        });
        video.play().then(syncBtn).catch(syncBtn);
      } else {
        video.pause();
        syncBtn();
      }
    }

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      togglePlay();
    });
    video.addEventListener("click", togglePlay);
    video.addEventListener("play", syncBtn);
    video.addEventListener("pause", syncBtn);
    syncBtn();
  });

  // 2. Copy-to-Clipboard buttons (commands & copy-paste prompts)
  async function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  }

  document.querySelectorAll(".copy-btn[data-copy-target]").forEach((btn) => {
    let resetTimer = null;
    btn.addEventListener("click", async () => {
      const target = document.getElementById(btn.dataset.copyTarget);
      if (!target) return;
      try {
        await copyText(target.textContent.trim());
        btn.textContent = "Copied";
        btn.classList.add("copied");
        if (resetTimer) clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          btn.textContent = "Copy";
          btn.classList.remove("copied");
        }, 1800);
      } catch {
        btn.textContent = "Failed";
      }
    });
  });

  // 3. Step Completion Tracker (persisted safely in localStorage)
  const STORAGE_KEY = "video-to-skill.completed-steps.v1";
  const stepCards = Array.from(document.querySelectorAll(".step-card[data-step]"));
  const progressCount = document.getElementById("progress-count");
  const progressFill = document.getElementById("progress-fill");

  const validIds = new Set(stepCards.map((card) => card.dataset.step));

  function loadDoneSteps() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (!Array.isArray(parsed)) return new Set();
      return new Set(parsed.map(String).filter((id) => validIds.has(id)));
    } catch {
      return new Set();
    }
  }

  function saveDoneSteps(set) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(set)));
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  }

  const doneSteps = loadDoneSteps();

  function syncStepUI() {
    stepCards.forEach((card) => {
      const id = card.dataset.step;
      const done = doneSteps.has(id);
      card.classList.toggle("is-done", done);
      const btn = card.querySelector(".done-btn");
      if (btn) {
        btn.setAttribute("aria-pressed", String(done));
        btn.textContent = done ? "Done" : "Mark done";
      }
    });
    const total = stepCards.length;
    const count = doneSteps.size;
    if (progressCount) progressCount.textContent = `${count} / ${total}`;
    if (progressFill && total > 0) {
      progressFill.style.width = `${Math.round((count / total) * 100)}%`;
    }
  }

  stepCards.forEach((card) => {
    const btn = card.querySelector(".done-btn");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const id = card.dataset.step;
      if (doneSteps.has(id)) {
        doneSteps.delete(id);
      } else {
        doneSteps.add(id);
      }
      saveDoneSteps(doneSteps);
      syncStepUI();
    });
  });
  syncStepUI();

  // 4. Sticky Guide Chapter Highlighting
  const guideLinks = Array.from(document.querySelectorAll("#guide-nav a"));
  const guideSections = guideLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  if (guideSections.length && "IntersectionObserver" in window) {
    const partObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          guideLinks.forEach((a) => {
            a.classList.toggle("active", a.getAttribute("href") === id);
          });
        });
      },
      { rootMargin: "-25% 0px -60% 0px" }
    );
    guideSections.forEach((sec) => partObserver.observe(sec));
  }

  // 5. Diagram Lightbox Dialog
  const dialog = document.getElementById("lightbox");
  const dialogImg = document.getElementById("lightbox-img");
  const dialogCaption = document.getElementById("lightbox-caption");
  const dialogClose = document.getElementById("lightbox-close");

  if (dialog && dialogImg && dialogCaption) {
    document.querySelectorAll("[data-lightbox-src]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const src = trigger.getAttribute("data-lightbox-src");
        const caption = trigger.getAttribute("data-lightbox-caption") || "Diagram preview";
        const thumb = trigger.querySelector("img");
        dialogImg.src = src;
        dialogImg.alt = thumb ? thumb.alt : caption;
        dialogCaption.textContent = caption;
        if (typeof dialog.showModal === "function") {
          dialog.showModal();
        }
      });
    });

    if (dialogClose) {
      dialogClose.addEventListener("click", () => dialog.close());
    }
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => {
      dialogImg.removeAttribute("src");
    });
  }
})();
