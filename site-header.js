const siteHeader = document.querySelector(".sticky-header");
const sectionMenu = siteHeader.querySelector(".section-menu");
const sectionMenuToggle = sectionMenu.querySelector("summary");

function updateHeaderOffset() {
  document.documentElement.style.setProperty("--header-height", `${siteHeader.offsetHeight}px`);
}

updateHeaderOffset();
if (typeof ResizeObserver === "function") {
  new ResizeObserver(updateHeaderOffset).observe(siteHeader);
} else {
  window.addEventListener("resize", updateHeaderOffset);
}

sectionMenu.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  sectionMenu.open = false;
  if (link.getAttribute("href").startsWith("#")) {
    const destination = document.getElementById(link.hash.slice(1));
    requestAnimationFrame(() => destination?.focus({ preventScroll: true }));
  }
});

sectionMenu.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || !sectionMenu.open) return;
  event.preventDefault();
  sectionMenu.open = false;
  sectionMenuToggle.focus();
});

document.addEventListener("pointerdown", (event) => {
  if (sectionMenu.open && !sectionMenu.contains(event.target)) sectionMenu.open = false;
});
