// Theme toggle
const root = document.documentElement;
const themeButton = document.querySelector(".theme-toggle");
const menuButton = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

const savedTheme = localStorage.getItem("portfolio-theme");
if (savedTheme === "light") root.classList.add("light");

if (themeButton) {
  themeButton.textContent = root.classList.contains("light") ? "☾" : "☼";
  themeButton.addEventListener("click", () => {
    root.classList.toggle("light");
    const theme = root.classList.contains("light") ? "light" : "dark";
    localStorage.setItem("portfolio-theme", theme);
    themeButton.textContent = theme === "light" ? "☾" : "☼";
  });
}

// Mobile navigation
if (menuButton && navLinks) {
  menuButton.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(open));
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
    });
  });
}

// Projects dropdown
const dropdownButton = document.querySelector(".dropdown-toggle");
const dropdownMenu = document.querySelector("#projects-menu");
const dropdown = document.querySelector(".nav-dropdown");

function closeProjectsDropdown() {
  if (!dropdownButton || !dropdownMenu) return;
  dropdownMenu.hidden = true;
  dropdownButton.setAttribute("aria-expanded", "false");
}

if (dropdownButton && dropdownMenu && dropdown && navLinks) {
  dropdownButton.addEventListener("click", (event) => {
    event.stopPropagation();
    const open = dropdownButton.getAttribute("aria-expanded") !== "true";
    dropdownMenu.hidden = !open;
    dropdownButton.setAttribute("aria-expanded", String(open));
  });

  // Close when another navigation option is hovered.
  navLinks.addEventListener("pointerover", (event) => {
    if (event.pointerType === "touch") return;
    if (
      !event.target.closest(".nav-dropdown") &&
      event.target.closest("a, button")
    ) {
      closeProjectsDropdown();
    }
  });

  // Close when clicking outside the dropdown.
  document.addEventListener("click", (event) => {
    if (!dropdown.contains(event.target)) closeProjectsDropdown();
  });

  // Close when the pointer moves sufficiently far from both button and menu.
  const closeDistance = 100;

  function distanceFromRect(x, y, rect) {
    const dx = Math.max(rect.left - x, 0, x - rect.right);
    const dy = Math.max(rect.top - y, 0, y - rect.bottom);
    return Math.hypot(dx, dy);
  }

  document.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" || dropdownMenu.hidden) return;

    const buttonRect = dropdownButton.getBoundingClientRect();
    const menuRect = dropdownMenu.getBoundingClientRect();
    const buttonDistance = distanceFromRect(
      event.clientX,
      event.clientY,
      buttonRect,
    );
    const menuDistance = distanceFromRect(
      event.clientX,
      event.clientY,
      menuRect,
    );

    if (Math.min(buttonDistance, menuDistance) > closeDistance) {
      closeProjectsDropdown();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeProjectsDropdown();
      dropdownButton.focus();
    }
  });
}

const hasHover = window.matchMedia("(hover: hover) and (pointer: fine)");

document.querySelectorAll(".project-card").forEach((card) => {
  const video = card.querySelector(".preview-hover");

  if (!video) return;

  // Desktop: play video when hovering.
  if (hasHover.matches) {
    card.addEventListener("mouseenter", () => {
      video.currentTime = 0;
      video.play().catch(() => {});
    });

    card.addEventListener("mouseleave", () => {
      video.pause();
      video.currentTime = 0;
    });
  }
});

// Expand/collapse project cards
const projectCards = [...document.querySelectorAll(".project-card")];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

projectCards.forEach((card) => {
  const details = card.querySelector(".project-expanded");
  if (!details) return;

  card.setAttribute("tabindex", "0");
  card.setAttribute("role", "button");
  card.setAttribute("aria-expanded", "false");
  details.setAttribute("aria-hidden", "true");

  function toggleCard() {
    const scrollYBefore = window.scrollY;
    const before = projectCards.map((projectCard) => ({
      card: projectCard,
      rect: projectCard.getBoundingClientRect(),
    }));

    const isExpanded = card.classList.toggle("is-expanded");
    
    // Mobile: play the video when the card expands.
    const video = card.querySelector(".preview-hover");

    if (video && !hasHover.matches) {
      if (isExpanded) {
        video.currentTime = 0;
        video.play().catch((error) => {
          console.log("Mobile video playback failed:", error);
        });
      } else {
        video.pause();
        video.currentTime = 0;
      }
    }

    card.setAttribute("aria-expanded", String(isExpanded));
    details.setAttribute("aria-hidden", String(!isExpanded));

    const after = projectCards.map((projectCard) => ({
      card: projectCard,
      rect: projectCard.getBoundingClientRect(),
    }));

    const oldCard = before.find((item) => item.card === card);
    const newCard = after.find((item) => item.card === card);
    const topDelta = newCard.rect.top - oldCard.rect.top;

    // Keep the toggled card at the same viewport position.
    window.scrollBy(0, topDelta);
    const scrollDelta = window.scrollY - scrollYBefore;

    if (reduceMotion.matches) return;

    after.forEach((item, index) => {
      const oldRect = before[index].rect;
      const newRect = item.rect;
      const dx = oldRect.left - newRect.left;
      const dy = oldRect.top - newRect.top + scrollDelta;

      if (item.card === card) {
        item.card.style.width = `${oldRect.width}px`;
        const animation = item.card.animate(
          [
            {
              width: `${oldRect.width}px`,
              transform: `translate(${dx}px, ${dy}px)`,
            },
            { width: `${newRect.width}px`, transform: "translate(0, 0)" },
          ],
          { duration: 400, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
        );
        animation.onfinish = () => {
          item.card.style.width = "";
        };
      } else {
        item.card.animate(
          [
            { transform: `translate(${dx}px, ${dy}px)` },
            { transform: "translate(0, 0)" },
          ],
          { duration: 400, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
        );
      }
    });
  }

  card.addEventListener("click", (event) => {
    // Don't toggle the whole card when a link or control is activated.
    if (event.target.closest("a, button")) return;
    toggleCard();
  });

  card.addEventListener("keydown", (event) => {
    if (event.target !== card) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggleCard();
    }
  });
});
