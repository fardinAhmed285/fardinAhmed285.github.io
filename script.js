// Theme toggle (dark Itachi crimson default, light option for recruiters)
const root = document.documentElement;
const themeBtn = document.getElementById("theme-toggle");
const themeIcon = themeBtn.querySelector(".theme-icon");
const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function setTheme(theme) {
  root.setAttribute("data-theme", theme);
  themeIcon.textContent = theme === "dark" ? "☀" : "☾";
  themeBtn.setAttribute("aria-pressed", String(theme === "light"));
  themeBtn.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} theme`);
  localStorage.setItem("portfolio-theme", theme);
}

const savedTheme = localStorage.getItem("portfolio-theme");
setTheme(savedTheme === "light" ? "light" : "dark");

themeBtn.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  setTheme(next);
});

// Project category filtering
const filterBtns = document.querySelectorAll(".filter-btn");
const projectCards = document.querySelectorAll(".project-card");
filterBtns.forEach((btn) => btn.setAttribute("aria-pressed", String(btn.classList.contains("active"))));

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => {
      b.classList.remove("active");
      b.setAttribute("aria-pressed", "false");
    });
    btn.classList.add("active");
    btn.setAttribute("aria-pressed", "true");
    const filter = btn.dataset.filter;
    projectCards.forEach((card) => {
      const match = filter === "all" || card.dataset.category === filter;
      card.classList.toggle("hidden", !match);
    });
  });
});

// Compact navigation for phones and small screens
const menuBtn = document.getElementById("menu-toggle");
const navigation = document.getElementById("primary-navigation");

function closeMenu() {
  navigation.classList.remove("is-open");
  menuBtn.setAttribute("aria-expanded", "false");
  menuBtn.setAttribute("aria-label", "Open navigation menu");
  menuBtn.querySelector("span").textContent = "☰";
}

menuBtn.addEventListener("click", () => {
  const isOpen = menuBtn.getAttribute("aria-expanded") !== "true";
  navigation.classList.toggle("is-open", isOpen);
  menuBtn.setAttribute("aria-expanded", String(isOpen));
  menuBtn.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
  menuBtn.querySelector("span").textContent = isOpen ? "×" : "☰";
});

navigation.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeMenu);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});

// Reveal content as it enters view, respecting reduced-motion preferences.
if ("IntersectionObserver" in window && !prefersReduced) {
  const revealItems = document.querySelectorAll(".section-head, .project-card, .pillar-card, .edu-card, .contact-box");
  revealItems.forEach((item) => item.classList.add("reveal"));
  document.body.classList.add("reveal-ready");

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealItems.forEach((item) => revealObserver.observe(item));
}

// Keep the matching navigation item highlighted while scrolling.
const sectionLinks = [...navigation.querySelectorAll("a[href^='#']")];
if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      sectionLinks.forEach((link) => {
        if (link.getAttribute("href") === `#${entry.target.id}`) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    });
  }, { rootMargin: "-25% 0px -65% 0px" });

  sectionLinks.forEach((link) => {
    const section = document.querySelector(link.getAttribute("href"));
    if (section) sectionObserver.observe(section);
  });
}

// Copy email button
const copyBtn = document.getElementById("copy-email-btn");
copyBtn.addEventListener("click", async () => {
  const email = copyBtn.dataset.email;
  try {
    await navigator.clipboard.writeText(email);
    const feedback = copyBtn.querySelector(".copy-feedback");
    feedback.textContent = "Copied";
    copyBtn.setAttribute("aria-label", "Email address copied");
    setTimeout(() => {
      feedback.textContent = "Copy";
      copyBtn.setAttribute("aria-label", "Copy email address");
    }, 2000);
  } catch {
    window.location.href = "mailto:" + email;
  }
});

// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// Subtle crimson neural network particle canvas
const canvas = document.getElementById("neural-canvas");
const ctx = canvas.getContext("2d");

let nodes = [];
const NODE_COUNT = 44;
const MAX_DIST = 140;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function initNodes() {
  nodes = Array.from({ length: NODE_COUNT }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    vx: (Math.random() - 0.5) * 0.35,
    vy: (Math.random() - 0.5) * 0.35,
    r: Math.random() * 1.6 + 1.1,
  }));
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const isLight = root.getAttribute("data-theme") === "light";
  const dotColor = isLight ? "rgba(220, 38, 38, 0.5)" : "rgba(239, 68, 68, 0.65)";
  const lineBase = isLight ? "185, 28, 28" : "220, 38, 38";

  for (let i = 0; i < nodes.length; i++) {
    const a = nodes[i];
    if (!prefersReduced) {
      a.x += a.vx;
      a.y += a.vy;
      if (a.x < 0 || a.x > canvas.width) a.vx *= -1;
      if (a.y < 0 || a.y > canvas.height) a.vy *= -1;
    }

    ctx.beginPath();
    ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
    ctx.fillStyle = dotColor;
    ctx.fill();

    for (let j = i + 1; j < nodes.length; j++) {
      const b = nodes[j];
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const dist = Math.hypot(dx, dy);
      if (dist < MAX_DIST) {
        const alpha = (1 - dist / MAX_DIST) * 0.24;
        ctx.strokeStyle = `rgba(${lineBase}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
  }

  if (!prefersReduced) {
    requestAnimationFrame(draw);
  }
}

resizeCanvas();
initNodes();
draw();
window.addEventListener("resize", () => {
  resizeCanvas();
  initNodes();
});
