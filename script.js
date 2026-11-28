document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.getElementById("buscar");
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
  const cards = Array.from(document.querySelectorAll(".card"));
  const resultsCount = document.getElementById("results-count");
  const emptyState = document.getElementById("empty-state");

  let activeFilter = "todos";

  function normalize(text) {
    return text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();
  }

  function applyFilters(animate = false) {
    const query = normalize(searchInput.value);
    let visible = 0;

    cards.forEach((card) => {
      const category = card.dataset.category || "";
      const searchText = normalize(
        (card.dataset.search || "") + " " + card.textContent
      );

      const matchesFilter = activeFilter === "todos" || category === activeFilter;
      const matchesQuery = query === "" || searchText.includes(query);
      const wasHidden = card.hidden;
      const show = matchesFilter && matchesQuery;

      card.hidden = !show;
      if (show) {
        visible += 1;
        if (animate && wasHidden) {
          card.classList.remove("card-enter");
          void card.offsetWidth;
          card.classList.add("card-enter");
        }
      }
    });

    const total = cards.length;
    const label = visible === 1 ? "trámite" : "trámites";
    resultsCount.textContent = `Mostrando ${visible} de ${total} ${label}.`;
    emptyState.hidden = visible !== 0;
  }

  if (filterButtons.length && searchInput && resultsCount && emptyState) {
    filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        activeFilter = button.dataset.filter || "todos";
        filterButtons.forEach((btn) => {
          const isActive = btn === button;
          btn.classList.toggle("active", isActive);
          btn.setAttribute("aria-pressed", String(isActive));
        });
        applyFilters(true);
      });
    });

    searchInput.addEventListener("input", () => applyFilters(true));
  }

  // Scroll reveal
  const revealTargets = document.querySelectorAll(".section-head, .card, .tip, .source-link, .hero-note, .detail-block, .detail-aside");
  revealTargets.forEach((el) => el.classList.add("reveal"));

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced || !("IntersectionObserver" in window)) {
    revealTargets.forEach((el) => el.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealTargets.forEach((el) => observer.observe(el));
  }

  if (resultsCount && emptyState && cards.length) {
    applyFilters();
  }
});