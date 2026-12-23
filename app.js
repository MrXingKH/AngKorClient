(() => {
  const config = window.ANGKOR_SITE;
  if (config) {
    document.querySelectorAll("[data-version]").forEach(element => {
      element.textContent = config.version;
    });
    document.querySelectorAll("[data-size]").forEach(element => {
      element.textContent = config.size;
    });
    document.querySelectorAll("[data-download]").forEach(link => {
      link.href = config.installerUrl;
      link.setAttribute("download", config.installerName);
    });
  }

  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");
  const navLinks = [...document.querySelectorAll(".nav-link")];

  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    nav.classList.toggle("is-open", open);
  }

  toggle.addEventListener("click", () => {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });
  document.querySelector(".brand").addEventListener("click", () => setMenu(false));
  document.querySelector(".header-download").addEventListener("click", () => setMenu(false));
  navLinks.forEach(link => link.addEventListener("click", () => setMenu(false)));
  document.addEventListener("click", event => {
    if (!event.target.closest(".site-header")) setMenu(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      toggle.focus();
    }
  });
  window.matchMedia("(min-width: 761px)").addEventListener("change", event => {
    if (event.matches) setMenu(false);
  });

  const sections = navLinks.map(link => document.querySelector(link.getAttribute("href")));
  let pendingFrame = false;
  function updateNavigation() {
    const threshold = document.querySelector(".site-header").offsetHeight + 55;
    let active = 0;
    sections.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= threshold) active = index;
    });
    if (window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
      active = sections.length - 1;
    }
    navLinks.forEach((link, index) => {
      link.classList.toggle("is-active", index === active);
      if (index === active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    pendingFrame = false;
  }
  window.addEventListener("scroll", () => {
    if (!pendingFrame) {
      pendingFrame = true;
      window.requestAnimationFrame(updateNavigation);
    }
  }, { passive: true });
  window.addEventListener("resize", updateNavigation);
  updateNavigation();

  const toast = document.querySelector(".toast");
  let toastTimer;
  document.querySelectorAll("[data-download]").forEach(link => {
    link.addEventListener("click", () => {
      toast.textContent = "Your download should start shortly.";
      toast.classList.add("is-visible");
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 4000);
    });
  });
  document.querySelector("#year").textContent = new Date().getFullYear();
})();
