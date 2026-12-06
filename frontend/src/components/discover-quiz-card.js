
import { isFavoriteQuiz } from '../data/favorites.js';
import '../discover.css';
export function renderDiscoverQuizCard(quiz, isFavorite = false) {
  const isFav = isFavorite || isFavoriteQuiz(quiz.id);
  return `
    <article class="discover-quiz-card">

      <div class="discover-card-top">

        <div class="discover-card-users">
          <span class="discover-users-icon" aria-hidden="true"></span>
          <span>${quiz.users}</span>
        </div>

        <button
          type="button"
          class="discover-card-favorite ${isFav ? 'active' : ''}"
          data-quiz-id="${quiz.id}"
          aria-label="${isFav ? 'Remove from favorites' : 'Add to favorites'}"
          aria-pressed="${isFav}"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="${isFav ? '#ffffff' : 'none'}" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
          </svg>
        </button>

      </div>

      <div class="discover-card-content">

        <span class="discover-card-category">
          ${quiz.category}
        </span>

        <h3 class="discover-card-title">
          ${quiz.title}
        </h3>

        <div class="discover-card-rating" aria-label="Rating: ${quiz.rating} out of 5">
          ${Array.from(
            { length: 5 },
            (_, index) => `<span class="${index < quiz.rating ? 'filled' : ''}">★</span>`
          ).join('')}
        </div>

        <a href="/quiz" class="discover-card-start">
          Start
        </a>

      </div>

    </article>
  `;
}
