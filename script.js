const root = document.documentElement;
const themeButton = document.querySelector(".theme-toggle");
const menuButton = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

const savedTheme = localStorage.getItem("portfolio-theme");
if (savedTheme === "light") root.classList.add("light");
themeButton.textContent = root.classList.contains("light") ? "☾" : "☼";
themeButton.addEventListener("click", () => {
  root.classList.toggle("light");
  const theme = root.classList.contains("light") ? "light" : "dark";
  localStorage.setItem("portfolio-theme", theme);
  themeButton.textContent = theme === "light" ? "☾" : "☼";
});

menuButton.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
});
navLinks.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  navLinks.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
}));
/*document.querySelector("#year").textContent = new Date().getFullYear();*/

const dropdownButton = document.querySelector(".dropdown-toggle");
const dropdownMenu = document.querySelector("#projects-menu");
const dropdown = document.querySelector(".nav-dropdown");

if (dropdownButton && dropdownMenu) {
  dropdownButton.addEventListener("click", () => {
  const isOpen = dropdownButton.getAttribute("aria-expanded") === "true";
  dropdownMenu.hidden = isOpen;
  dropdownButton.setAttribute("aria-expanded", String(!isOpen));
  });
}

// Maximum distance, in pixels, from the button or menu.
const closeDistance = 100;

function distanceFromRect(x, y, rect) {
  const dx = Math.max(rect.left - x, 0, x - rect.right);
  const dy = Math.max(rect.top - y, 0, y - rect.bottom);

  return Math.hypot(dx, dy);
}

function distanceFromRectX(x, rect) {
  return Math.max(rect.left - x, 0, x - rect.right);
}

function distanceFromRectY(y, rect) {
  return Math.max(rect.top - y, 0, y - rect.bottom);
}

document.addEventListener("pointermove", event => {
  // Only use mouse movement for this behavior.
  if (event.pointerType !== "mouse") return;

  // Don't do anything while the menu is already closed.
  if (dropdownMenu.hidden) return;

  const buttonRect = dropdownButton.getBoundingClientRect();
  const menuRect = dropdownMenu.getBoundingClientRect();

  const buttonDistance = distanceFromRect(
    event.clientX,
    event.clientY,
    buttonRect
  );

  const menuDistance = distanceFromRect(
    event.clientX,
    event.clientY,
    menuRect
  );

  // Close only when the pointer is far from both elements.
  if (Math.min(buttonDistance, menuDistance) > closeDistance) {
    dropdownMenu.hidden = true;
    dropdownButton.setAttribute("aria-expanded", "false");
  }

  const navLinks = document.querySelector(".nav-links");

  if (navLinks && dropdownButton && dropdownMenu) {
    navLinks.addEventListener("pointerover", event => {
      // Keep the dropdown open when hovering over Projects or its menu.
      if (event.target.closest(".nav-dropdown")) return;

      // Close it when hovering over another navigation link or button.
      if (event.target.closest("a, button")) {
        dropdownMenu.hidden = true;
        dropdownButton.setAttribute("aria-expanded", "false");
      }
    });
  }
});

document.querySelectorAll(".project-card").forEach(card => {
  const video = card.querySelector(".preview-hover");

  if (!video) return;

  card.addEventListener("mouseenter", () => {
    video.currentTime = 0;
    video.play().catch(error => {
      console.log("Video playback could not start:", error);
    });
  });

  card.addEventListener("mouseleave", () => {
    video.pause();
    video.currentTime = 0;
  });
});