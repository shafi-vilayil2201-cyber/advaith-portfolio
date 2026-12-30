// Responsive navigation layout synchronization (single <nav> tree)
(() => {
  const header = document.getElementById("site-header");
  const inner = header?.querySelector(".header-inner");
  const menu = document.getElementById("site-menu");
  if (!header || !inner || !menu) return;

  let lastWide = null;
  let lastHeaderWidth = 0;

  function syncNavLayout() {
    const currentWidth = header.clientWidth;
    if (lastWide === false && currentWidth <= lastHeaderWidth) {
      return;
    }
    lastHeaderWidth = currentWidth;

    const wasOpen =
      typeof menu.matches === "function" && menu.matches(":popover-open");

    header.classList.add("is-measuring");
    header.classList.add("is-wide");
    menu.removeAttribute("popover");

    const fitsWide = inner.scrollWidth <= inner.clientWidth;

    if (fitsWide) {
      header.classList.add("is-wide");
      menu.removeAttribute("popover");
      lastWide = true;
    } else {
      header.classList.remove("is-wide");
      menu.setAttribute("popover", "auto");
      lastWide = false;
      if (wasOpen && typeof menu.showPopover === "function") {
        try {
          menu.showPopover();
        } catch {
          // Ignore if popover cannot be reopened during resize
        }
      }
    }

    requestAnimationFrame(() => {
      header.classList.remove("is-measuring");
    });
  }

  // Close popover when a navigation link is clicked in narrow mode
  menu.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link) return;
    if (!header.classList.contains("is-wide") && typeof menu.hidePopover === "function") {
      try {
        menu.hidePopover();
      } catch {
        // Ignore
      }
    }
    menu.querySelectorAll("a[aria-current='page']").forEach((el) => {
      el.removeAttribute("aria-current");
    });
    if (!link.classList.contains("nav-cta")) {
      link.setAttribute("aria-current", "page");
    }
  });

  if (typeof ResizeObserver !== "undefined") {
    const observer = new ResizeObserver(syncNavLayout);
    observer.observe(header);
    observer.observe(menu);
  } else {
    window.addEventListener("resize", syncNavLayout);
  }

  syncNavLayout();
})();

// Scroll-reveal fallback for browsers without CSS view timelines
(() => {
  const supportsViewTimeline =
    window.CSS &&
    CSS.supports("(animation-timeline: view()) and (animation-range: entry)");
  const prefersMotion = window.matchMedia("(prefers-reduced-motion: no-preference)").matches;

  if (supportsViewTimeline || !prefersMotion || typeof IntersectionObserver === "undefined") {
    return;
  }

  const targets = document.querySelectorAll(".reveal");
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.remove("will-reveal");
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12 }
  );

  targets.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top > window.innerHeight * 0.92) {
      el.classList.add("will-reveal");
      observer.observe(el);
    }
  });
})();

// Accessible detail dialog for Teaching Practice cards
(() => {
  const dialog = document.getElementById("practice-dialog");
  const closeBtn = document.getElementById("dialog-close");
  const eyebrowEl = document.getElementById("dialog-eyebrow");
  const titleEl = document.getElementById("dialog-title");
  const subtitleEl = document.getElementById("dialog-subtitle");
  const pointsEl = document.getElementById("dialog-points");
  const ctaEl = document.getElementById("dialog-cta");

  if (!dialog || !titleEl || !pointsEl) return;

  const details = {
    lessons: {
      eyebrow: "/ Teaching Practice",
      title: "Structured Lesson Design",
      subtitle: "Student Teacher — B.Ed Teaching Practice (Physical Science)",
      points: [
        "Planned and delivered structured Physical Science lessons, translating Physics and Chemistry concepts into clear, relatable explanations tailored to student needs.",
        "Prepared detailed lesson plans, measurable learning objectives, and curriculum-aligned instructional materials.",
        "Built a strong foundation in core Physics principles, analytical reasoning, mathematical problem solving, and laboratory practices."
      ]
    },
    demos: {
      eyebrow: "/ Classroom Engagement",
      title: "Classroom Demonstrations",
      subtitle: "Activity-based learning & inclusive classroom management",
      points: [
        "Conducted classroom demonstrations and interactive questioning sessions to boost participation and conceptual clarity.",
        "Maintained a disciplined, inclusive classroom while integrating mentor feedback to continuously refine instructional delivery."
      ]
    },
    assessment: {
      eyebrow: "/ Evaluation & Growth",
      title: "Assessment & Evaluation",
      subtitle: "Formative & summative tracking for varied learning paces",
      points: [
        "Designed and evaluated quizzes, worksheets, unit tests, and formative assessments to track progress and guide remedial support.",
        "Experienced in question paper and quiz design aligned with clear, measurable learning objectives."
      ]
    },
    ai: {
      eyebrow: "/ EdTech Integration",
      title: "AI-Integrated Workflows",
      subtitle: "Claude AI, Google Gemini & ChatGPT for pedagogy-first teaching",
      points: [
        "Uses Claude AI, Google Gemini, and ChatGPT for student-centered lesson design, class preparation, and content creation.",
        "Creates differentiated explanations, step-by-step breakdowns, real-world analogies, and revision guides for varied learning paces.",
        "Builds question banks, formative quizzes, worksheets, rubrics, and activity ideas with AI-assisted workflows.",
        "Applies responsible, pedagogy-first educational technology to strengthen engagement, critical thinking, and classroom productivity."
      ]
    }
  };

  let lastTrigger = null;

  document.querySelectorAll("[data-practice]").forEach((button) => {
    button.addEventListener("click", () => {
      const key = button.getAttribute("data-practice");
      const entry = details[key];
      if (!entry) return;

      lastTrigger = button;
      eyebrowEl.textContent = entry.eyebrow;
      titleEl.textContent = entry.title;
      subtitleEl.textContent = entry.subtitle;
      pointsEl.innerHTML = "";
      for (const point of entry.points) {
        const li = document.createElement("li");
        li.textContent = point;
        pointsEl.appendChild(li);
      }
      dialog.showModal();
    });
  });

  closeBtn?.addEventListener("click", () => dialog.close());
  ctaEl?.addEventListener("click", () => dialog.close());

  // Light dismiss on backdrop click
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });

  dialog.addEventListener("close", () => {
    lastTrigger?.focus();
  });
})();
