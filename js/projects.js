(() => {
  "use strict";

  const IMAGE_BASE_PATH = "../assets/images/projects/shared/";

  const INDUSTRY_IMAGES = {
    all: "interros-coins.png",
    development: "development-coins.png",
    engineering: "engineering-coins.png",
    media: "media-coins.png",
    metallurgy: "metallurgy-coins.png",
    "oil-gas": "oil-gas-coins.png",
    transport: "transport-coins.png",
    finance: "finance-coins.png",
  };

  const filters = document.querySelector("[data-project-filters]");
  const cards = [...document.querySelectorAll("[data-project-category]")];
  const grid = document.querySelector("#project-grid");
  const bannerTitle = document.querySelector("[data-industry-title]");
  const bannerImage = document.querySelector("[data-industry-image]");
  const banner = document.querySelector("[data-industry-banner]");
  const status = document.querySelector("[data-project-status]");

  if (!filters || !grid || !bannerTitle || !bannerImage || !banner || !status)
    return;

  function filterProjects(category) {
    let visibleCount = 0;

    cards.forEach((card) => {
      const visible =
        category === "all" || card.dataset.projectCategory === category;

      card.hidden = !visible;

      if (visible) visibleCount += 1;
    });

    filters.querySelectorAll("[data-project-filter]").forEach((button) => {
      const selected = button.dataset.projectFilter === category;

      button.classList.toggle("projects__filter--active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });

    const selectedButton = filters.querySelector('[aria-pressed="true"]');
    const industry = selectedButton?.textContent.trim() || "Все отрасли";

    // Обновляем заголовок баннера
    bannerTitle.textContent = industry;

    // Обновляем изображение баннера
    const imageName = INDUSTRY_IMAGES[category] ?? INDUSTRY_IMAGES.all;

    bannerImage.src = `${IMAGE_BASE_PATH}${imageName}`;

    // Управляем видимостью
    banner.hidden = category === "all";
    grid.hidden = visibleCount === 0;

    status.textContent = `${industry}. Показано проектов: ${visibleCount}`;
  }

  filters.addEventListener("click", (event) => {
    const button = event.target.closest("[data-project-filter]");

    if (button && filters.contains(button)) {
      filterProjects(button.dataset.projectFilter);
    }
  });

  filters.hidden = false;
})();
