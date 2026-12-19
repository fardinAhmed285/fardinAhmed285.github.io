// Theme toggle (dark Itachi crimson default, light option for recruiters)
const root = document.documentElement;
const themeBtn = document.getElementById("theme-toggle");
const themeIcon = themeBtn.querySelector(".theme-icon");

function setTheme(theme) {
  root.setAttribute("data-theme", theme);
  themeIcon.textContent = theme === "dark" ? "☀" : "☾";
  localStorage.setItem("portfolio-theme", theme);
}

const savedTheme = localStorage.getItem("portfolio-theme");
if (savedTheme === "light" || savedTheme === "dark") {
  setTheme(savedTheme);
}

themeBtn.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  setTheme(next);
});

// Project category filtering
const filterBtns = document.querySelectorAll(".filter-btn");
const projectCards = document.querySelectorAll(".project-card");

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const filter = btn.dataset.filter;
    projectCards.forEach((card) => {
      const match = filter === "all" || card.dataset.category === filter;
      card.classList.toggle("hidden", !match);
    });
  });
});

// Copy email button
const copyBtn = document.getElementById("copy-email-btn");
copyBtn.addEventListener("click", async () => {
  const email = copyBtn.dataset.email;
  try {
    await navigator.clipboard.writeText(email);
    const original = copyBtn.textContent;
    copyBtn.textContent = "Copied: " + email;
    setTimeout(() => (copyBtn.textContent = original), 2000);
  } catch {
    window.location.href = "mailto:" + email;
  }
});

// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// Subtle crimson neural network particle canvas
const canvas = document.getElementById("neural-canvas");
const ctx = canvas.getContext("2d");
const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
