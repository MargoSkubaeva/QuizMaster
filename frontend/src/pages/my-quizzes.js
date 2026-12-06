import { renderDashboardHeader } from '../components/dashboard-header.js';
import { renderMyQuizCard } from '../components/my-quiz-card.js';
import { getMyQuizzes, deleteMyQuiz } from '../data/my-quizzes.js';

import '../discover.css';
import '../my-quizzes.css';

const PAGE_SIZE = 8;

export function renderMyQuizzes() {
  const quizzes = getMyQuizzes();

  return `
    <div class="dashboard-page discover-page my-quizzes-page">

      ${renderDashboardHeader('my-quizzes')}

      <main class="dashboard-main discover-main my-quizzes-main">

        <div class="dashboard-heading">

          <h1 class="dashboard-title">My quize</h1>

          <a href="/create-quiz" class="dashboard-create-button">
            <span class="dashboard-create-icon">+</span>
            <span>Create quiz</span>
          </a>

        </div>

        <div class="discover-toolbar my-quizzes-toolbar">

          <input
            type="search"
            id="my-quizzes-search"
            class="discover-search"
            placeholder="Search"
            aria-label="Search my quizzes"
          />

        </div>

        <div
          class="discover-quiz-grid my-quizzes-grid"
          id="my-quizzes-grid"
        >
          ${
            quizzes.length
              ? quizzes.slice(0, PAGE_SIZE).map(renderMyQuizCard).join('')
              : `
                <p class="my-quizzes-empty">
                  No quizzes yet.
                </p>
              `
          }
        </div>

        <div class="dashboard-load-more-wrapper">

          <button
            type="button"
            class="dashboard-load-more"
            id="my-quizzes-load-more"
            ${quizzes.length <= PAGE_SIZE ? 'hidden' : ''}
          >
            Load more
          </button>

        </div>

      </main>

    </div>
  `;
}

export function initMyQuizzesPage() {
  const page = document.querySelector('.my-quizzes-page');

  if (!page) return;

  const searchInput = page.querySelector('#my-quizzes-search');
  const grid = page.querySelector('#my-quizzes-grid');
  const loadMoreButton = page.querySelector('#my-quizzes-load-more');

  let visibleCount = PAGE_SIZE;

  function getFilteredQuizzes() {
    const query = searchInput.value.trim().toLowerCase();

    return getMyQuizzes().filter((quiz) => {
      return (
        quiz.title.toLowerCase().includes(query) ||
        (quiz.category || '').toLowerCase().includes(query)
      );
    });
  }

  function closeMenus() {
    page.querySelectorAll('.my-quiz-dropdown').forEach((menu) => {
      menu.hidden = true;
    });

    page.querySelectorAll('.my-quiz-menu-button').forEach((button) => {
      button.setAttribute('aria-expanded', 'false');
    });
  }

  function updateGrid() {
    const quizzes = getFilteredQuizzes();

    grid.innerHTML = quizzes.length
      ? quizzes.slice(0, visibleCount).map(renderMyQuizCard).join('')
      : `
        <p class="my-quizzes-empty">
          No quizzes found.
        </p>
      `;

    loadMoreButton.hidden = visibleCount >= quizzes.length;
  }

  searchInput.addEventListener('input', () => {
    visibleCount = PAGE_SIZE;
    updateGrid();
  });

  loadMoreButton.addEventListener('click', () => {
    visibleCount += PAGE_SIZE;
    updateGrid();
  });

  page.addEventListener('click', (event) => {
    const menuButton = event.target.closest('.my-quiz-menu-button');

    if (menuButton) {
      const card = menuButton.closest('.my-quiz-card');
      const menu = card.querySelector('.my-quiz-dropdown');
      const shouldOpen = menu.hidden;

      closeMenus();

      if (shouldOpen) {
        menu.hidden = false;
        menuButton.setAttribute('aria-expanded', 'true');
      }

      return;
    }

    const actionButton = event.target.closest('.my-quiz-dropdown-item');

    if (actionButton) {
      const quizId = actionButton.dataset.quizId;
      const action = actionButton.dataset.action;

      closeMenus();

      if (action === 'delete') {
        const confirmed = window.confirm(
          'Are you sure you want to delete this quiz?'
        );

        if (confirmed) {
          deleteMyQuiz(quizId);
          updateGrid();
        }
      }

      if (action === 'edit') {
        const editUrl = `/create-quiz?edit=${encodeURIComponent(quizId)}`;

        window.history.pushState({}, '', editUrl);
        window.dispatchEvent(new PopStateEvent('popstate'));
      }

      return;
    }

    if (!event.target.closest('.my-quiz-dropdown')) {
      closeMenus();
    }
  });

  page.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeMenus();
    }
  });

  updateGrid();
}
