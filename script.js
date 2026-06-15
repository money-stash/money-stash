const navToggle = document.querySelector("[data-nav-toggle]");
const nav = document.querySelector("[data-nav]");
const navLinks = [...document.querySelectorAll(".nav a")];
const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const mobileNavQuery = window.matchMedia("(max-width: 760px)");

function setNavState(isOpen) {
  nav.classList.toggle("open", isOpen);
  navToggle?.classList.toggle("active", isOpen);
  navToggle?.setAttribute("aria-expanded", String(isOpen));

  if (mobileNavQuery.matches) {
    nav.setAttribute("aria-hidden", String(!isOpen));
    navLinks.forEach((link) => {
      link.tabIndex = isOpen ? 0 : -1;
    });
  } else {
    nav.removeAttribute("aria-hidden");
    navLinks.forEach((link) => {
      link.removeAttribute("tabindex");
    });
  }
}

setNavState(false);
mobileNavQuery.addEventListener("change", () => setNavState(false));

navToggle?.addEventListener("click", () => {
  setNavState(!nav.classList.contains("open"));
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    setNavState(false);
  });
});

const activeObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
      });
    });
  },
  { rootMargin: "-35% 0px -55% 0px", threshold: 0.01 }
);

sections.forEach((section) => activeObserver.observe(section));

const revealTargets = [
  ...document.querySelectorAll(".section > .eyebrow, .section > h2, .card, .process-line article, .why-grid article, .contact-card, .status-grid"),
];

revealTargets.forEach((element, index) => {
  element.classList.add("reveal");
  element.style.setProperty("--delay", `${Math.min(index % 8, 7) * 55}ms`);
});

if (prefersReducedMotion) {
  revealTargets.forEach((element) => element.classList.add("visible"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -80px 0px" }
  );

  revealTargets.forEach((element) => revealObserver.observe(element));
}

const randomChars = "01AUTOMATESautomates";

function scrambleText(element, finalText, duration = 900) {
  if (prefersReducedMotion) {
    element.textContent = finalText;
    return;
  }

  const start = performance.now();

  function frame(now) {
    const progress = Math.min((now - start) / duration, 1);
    const fixed = Math.floor(progress * finalText.length);
    const nextText = finalText
      .split("")
      .map((char, index) => {
        if (char === " ") return " ";
        if (index < fixed) return char;
        return randomChars[Math.floor(Math.random() * randomChars.length)];
      })
      .join("");

    element.textContent = nextText;

    if (progress < 1) {
      requestAnimationFrame(frame);
    } else {
      element.textContent = finalText;
    }
  }

  requestAnimationFrame(frame);
}

const heroAccent = document.querySelector("h1 span");

if (heroAccent) {
  heroAccent.classList.add("scramble");
  heroAccent.style.width = `${Math.ceil(heroAccent.getBoundingClientRect().width) + 18}px`;
  scrambleText(heroAccent, heroAccent.textContent.trim(), 1100);
}

const terminalWindow = document.querySelector(".terminal-window");
const terminalItems = [...document.querySelectorAll(".terminal-body p, .terminal-body li")];
const terminalOriginals = terminalItems.map((item) => item.textContent);
let terminalStarted = false;

if (!prefersReducedMotion) {
  terminalItems.forEach((item) => {
    item.textContent = "";
  });
}

async function typeTerminal() {
  if (prefersReducedMotion || terminalStarted) return;

  terminalStarted = true;

  for (let itemIndex = 0; itemIndex < terminalItems.length; itemIndex += 1) {
    const item = terminalItems[itemIndex];
    const text = terminalOriginals[itemIndex];
    item.classList.add("typing");

    for (let charIndex = 0; charIndex <= text.length; charIndex += 1) {
      item.textContent = text.slice(0, charIndex);
      await new Promise((resolve) => setTimeout(resolve, itemIndex < 4 ? 18 : 8));
    }

    item.classList.remove("typing");
    await new Promise((resolve) => setTimeout(resolve, itemIndex < 4 ? 120 : 34));
  }
}

if (terminalWindow && !prefersReducedMotion) {
  const terminalObserver = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        terminalObserver.disconnect();
        setTimeout(typeTerminal, 180);
      }
    },
    { threshold: 0.32, rootMargin: "0px 0px -12% 0px" }
  );

  terminalObserver.observe(terminalWindow);
}
