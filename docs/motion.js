(() => {
  "use strict";

  function splitWords(heading) {
    const words = heading.textContent.trim().split(/\s+/);
    heading.replaceChildren(
      ...words.flatMap((word, index) => {
        const mask = document.createElement("span");
        const inner = document.createElement("span");
        mask.className = "word-mask";
        inner.style.setProperty("--i", index);
        inner.textContent = word;
        mask.append(inner);
        return index ? [" ", mask] : [mask];
      })
    );
  }

  function startReveals() {
    if (!("IntersectionObserver" in window)) return;

    const effects = {
      "reveal-words": ".section-head h2",
      "reveal-up": ".section-head .lede, .part > h3, .guide-rail, .prompt-card, .table-wrap",
      "reveal-step": ".part > ol > .step-card",
      "reveal-wipe": ".diagram-frame img",
      "reveal-group": ".specs, .path-list, .dna-grid, tbody, .faq",
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -10% 0px" }
    );

    for (const [effect, selector] of Object.entries(effects)) {
      for (const element of document.querySelectorAll(selector)) {
        // Never hide elements inside hidden tab panels or already visible above the fold
        if (element.closest("[hidden]")) continue;
        if (element.getBoundingClientRect().top < window.innerHeight) continue;

        if (effect === "reveal-words") {
          splitWords(element);
        }
        if (effect === "reveal-group") {
          Array.from(element.children).forEach((child, i) => {
            child.style.setProperty("--i", i);
          });
        }
        element.classList.add(effect);
        observer.observe(element);
      }
    }
  }

  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    startReveals();
  }
})();
