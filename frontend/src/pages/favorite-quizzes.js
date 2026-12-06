import { renderDashboardHeader } from '../components/dashboard-header.js';
import { renderDiscoverQuizCard } from '../components/discover-quiz-card.js';
import { quizzes } from '../data/quizzes.js';
import { getFavoriteIds } from '../data/favorites.js';
import '../discover.css';

function getFavoriteQuizzes() {
  const favoriteIds = getFavoriteIds();
  return quizzes.filter((quiz) => favoriteIds.includes(String(quiz.id)));
}

export function renderFavoriteQuizzes() {
  const favoriteQuizzes = getFavoriteQuizzes();

  return `
    <div class="dashboard-page discover-page favorite-page">
      ${renderDashboardHeader('favorites')}

      <main class="dashboard-main discover-main">
        <div class="dashboard-heading">
          <h1 class="dashboard-title">Favorite quize</h1>

          <a href="/create-quiz" class="dashboard-create-button">
            <span class="dashboard-create-icon">+</span>
            <span>Create quiz</span>
          </a>
        </div>

        <div class="discover-toolbar">
          <input
            type="search"
            id="favorite-search"
            class="discover-search"
            placeholder="Search"
            aria-label="Search favorite quizzes"
          />
        </div>

        <div class="discover-quiz-grid" id="favorite-quiz-grid">
          ${
            favoriteQuizzes.length
              ? favoriteQuizzes.map((quiz) => renderDiscoverQuizCard(quiz)).join('')
              : '<p style="color: #999; grid-column: 1 / -1;">No favorite quizzes yet.</p>'
          }
        </div>

        <div class="dashboard-load-more-wrapper">
          <button type="button" class="dashboard-load-more" id="favorite-load-more">
            Load more
          </button>
        </div>
      </main>
    </div>
  `;
}

export function initFavoriteQuizzesPage() {
  const searchInput = document.getElementById('favorite-search');
  const grid = document.getElementById('favorite-quiz-grid');

  if (!grid) return;

  function updateGrid() {
    const query = searchInput?.value.trim().toLowerCase() || '';
    const favoriteQuizzes = getFavoriteQuizzes().filter((quiz) => {
      if (!query) return true;
      return (
        quiz.title.toLowerCase().includes(query) ||
        quiz.category?.toLowerCase().includes(query)
      );
    });

    grid.innerHTML = favoriteQuizzes.length
      ? favoriteQuizzes.map((quiz) => renderDiscoverQuizCard(quiz)).join('')
      : '<p style="color: #999; grid-column: 1 / -1;">No favorite quizzes found.</p>';
  }

  searchInput?.addEventListener('input', updateGrid);
}