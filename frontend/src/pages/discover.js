import { renderDashboardHeader } from '../components/dashboard-header.js';
import { renderDiscoverQuizCard } from '../components/discover-quiz-card.js';
import { quizzes } from '../data/quizzes.js';
import '../discover.css';
const PAGE_SIZE = 4;

const allCategories = [
  ...new Set(quizzes.map((q) => q.category).filter(Boolean)),
];

export function renderDiscover() {
  return `
    <div class="dashboard-page discover-page">
      ${renderDashboardHeader('discover')}

      <main class="dashboard-main discover-main">
        <div class="dashboard-heading">
          <h1 class="dashboard-title">Discover</h1>

          <a href="/create-quiz" class="dashboard-create-button">
            <span class="dashboard-create-icon">+</span>
            <span>Create quiz</span>
          </a>
        </div>

        <div class="discover-toolbar">
          <input
            type="search"
            id="discover-search"
            class="discover-search"
            placeholder="Search"
            aria-label="Search quizzes"
          />

          <button type="button" id="discover-filters-toggle" class="discover-filter-btn">
            <span class="discover-filter-icon"></span>
            <span>Filters</span>
          </button>

          <select id="discover-audience" class="discover-filter" aria-label="Filter by audience">
            <option value="">All audiences</option>
            <option value="adults">For adults</option>
            <option value="children">For children</option>
          </select>

          <div class="discover-dropdown" id="discover-themes-dropdown">
            <button type="button" id="discover-themes-btn" class="discover-filter-btn">
              <span>Themes</span>
              <span>▾</span>
            </button>

            <div class="discover-dropdown-menu" id="discover-themes-menu" hidden>
              ${allCategories
                .map(
                  (category) => `
                <label class="discover-dropdown-item">
                  <input type="checkbox" value="${category}" class="discover-theme-checkbox" />
                  <span>${category}</span>
                </label>
              `
                )
                .join('')}
            </div>
          </div>
        </div>

        <div class="discover-meta-row">
          <div class="discover-results" id="discover-results">
            <span>Result:</span>
            <span class="discover-results-count" id="discover-results-count">74</span>
            <span id="discover-results-summary">(For adults, themes: Cinema, Science, Literature)</span>
          </div>

          <div class="discover-rating-filter">
            <span>Specify the desired rating:</span>
            <div class="discover-rating-stars" id="discover-rating-stars">
              ${[1, 2, 3, 4, 5]
                .map(
                  (star) => `
                <button
                  type="button"
                  class="discover-rating-star"
                  data-rating="${star}"
                  aria-label="Minimum rating ${star}"
                ></button>
              `
                )
                .join('')}
            </div>
          </div>
        </div>

        <div class="discover-quiz-grid" id="discover-quiz-grid">
          ${quizzes
            .slice(0, PAGE_SIZE)
            .map((quiz) => renderDiscoverQuizCard(quiz))
            .join('')}
        </div>

        <div class="dashboard-load-more-wrapper">
          <button type="button" class="dashboard-load-more" id="discover-load-more">
            Load more
          </button>
        </div>
      </main>
    </div>
  `;
}

export function initDiscoverPage() {
  const searchInput = document.getElementById('discover-search');
  const audienceSelect = document.getElementById('discover-audience');
  const themesBtn = document.getElementById('discover-themes-btn');
  const themesMenu = document.getElementById('discover-themes-menu');
  const themeCheckboxes = document.querySelectorAll('.discover-theme-checkbox');
  const ratingStars = document.querySelectorAll('.discover-rating-star');
  const grid = document.getElementById('discover-quiz-grid');
  const countEl = document.getElementById('discover-results-count');
  const summaryEl = document.getElementById('discover-results-summary');

  if (!grid) return;

  let selectedRating = 0;
  let visibleCount = PAGE_SIZE;

  const loadMoreButton = document.getElementById('discover-load-more');

  themesBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    themesMenu.hidden = !themesMenu.hidden;
  });

  document.addEventListener('click', (e) => {
    if (
      themesMenu &&
      !themesMenu.hidden &&
      !e.target.closest('#discover-themes-dropdown')
    ) {
      themesMenu.hidden = true;
    }
  });

  function applyFilters() {
    const query = searchInput?.value.trim().toLowerCase() || '';
    const audience = audienceSelect?.value || '';
    const selectedThemes = [...themeCheckboxes]
      .filter((cb) => cb.checked)
      .map((cb) => cb.value);

    const filtered = quizzes.filter((quiz) => {
      const matchesSearch =
        !query ||
        quiz.title.toLowerCase().includes(query) ||
        quiz.category?.toLowerCase().includes(query);

      const matchesAudience =
        !audience || !quiz.audience || quiz.audience.toLowerCase() === audience;

      const matchesTheme =
        selectedThemes.length === 0 || selectedThemes.includes(quiz.category);

      const matchesRating =
        !selectedRating || (quiz.rating || 0) >= selectedRating;

      return matchesSearch && matchesAudience && matchesTheme && matchesRating;
    });

    grid.innerHTML = filtered.length
      ? filtered
          .slice(0, visibleCount)
          .map((quiz) => renderDiscoverQuizCard(quiz))
          .join('')
      : '<p style="color: #999; grid-column: 1 / -1;">No quizzes found.</p>';

    if (loadMoreButton) {
      loadMoreButton.hidden = visibleCount >= filtered.length;
    }

    if (countEl) countEl.textContent = filtered.length;
    const hasFilters = Boolean(
      query || audience || selectedThemes.length || selectedRating
    );

    if (countEl) {
      countEl.textContent = hasFilters ? filtered.length : '74';
    }

    if (summaryEl) {
      if (!hasFilters) {
        summaryEl.textContent =
          '(For adults, themes: Cinema, Science, Literature)';
      } else {
        const parts = [];
        if (audience)
          parts.push(audience === 'adults' ? 'For adults' : 'For children');
        if (selectedThemes.length)
          parts.push(`themes: ${selectedThemes.join(', ')}`);
        if (selectedRating) parts.push(`rating: ${selectedRating}+`);
        summaryEl.textContent = parts.length
          ? `(${parts.join(', ')})`
          : '(All quizzes)';
      }
    }
    if (summaryEl) {
      const parts = [];
      if (audience)
        parts.push(audience === 'adults' ? 'For adults' : 'For children');
      if (selectedThemes.length)
        parts.push(`themes: ${selectedThemes.join(', ')}`);
      if (selectedRating) parts.push(`rating: ${selectedRating}+`);
      summaryEl.textContent = parts.length
        ? `(${parts.join(', ')})`
        : '(All quizzes)';
    }
  }

  function resetAndApplyFilters() {
    visibleCount = PAGE_SIZE;
    applyFilters();
  }

  searchInput?.addEventListener('input', resetAndApplyFilters);

  audienceSelect?.addEventListener('change', resetAndApplyFilters);

  themeCheckboxes.forEach((cb) =>
    cb.addEventListener('change', resetAndApplyFilters)
  );

  loadMoreButton?.addEventListener('click', () => {
    visibleCount += PAGE_SIZE;
    applyFilters();
  });

  ratingStars.forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = Number(btn.dataset.rating);
      selectedRating = selectedRating === value ? 0 : value;

      ratingStars.forEach((s) => {
        s.classList.toggle(
          'active',
          Number(s.dataset.rating) <= selectedRating
        );
      });

      resetAndApplyFilters();
    });
  });

  applyFilters();
}
