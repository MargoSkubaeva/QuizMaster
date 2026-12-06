import { isFavoriteQuiz } from '../data/favorites.js';
import '../discover.css';
import '../my-quizzes.css';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderMyQuizCard(quiz) {
  const isFav = isFavoriteQuiz(quiz.id);
  const quizId = escapeHtml(quiz.id);

  return `
    <article
      class="discover-quiz-card my-quiz-card"
      data-my-quiz-id="${quizId}"
    >
      <div class="discover-card-top">

        <div class="discover-card-users">
          <span
            class="discover-users-icon"
            aria-hidden="true"
          ></span>
          <span>${escapeHtml(quiz.users)}</span>
        </div>

        <div class="my-quiz-card-actions">

          <button
            type="button"
            class="discover-card-favorite ${isFav ? 'active' : ''}"
            data-quiz-id="${quizId}"
            aria-label="${isFav ? 'Remove from favorites' : 'Add to favorites'}"
            aria-pressed="${isFav}"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="${isFav ? '#ffffff' : 'none'}"
              stroke="#ffffff"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
          </button>

          <button
            type="button"
            class="my-quiz-menu-button"
            data-quiz-id="${quizId}"
            aria-label="Quiz actions"
            aria-expanded="false"
            aria-controls="quiz-menu-${quizId}"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <circle cx="5" cy="12" r="2"/>
              <circle cx="12" cy="12" r="2"/>
              <circle cx="19" cy="12" r="2"/>
            </svg>
          </button>

          <div
            class="my-quiz-dropdown"
            id="quiz-menu-${quizId}"
            hidden
          >
            <button
              type="button"
              class="my-quiz-dropdown-item"
              data-action="edit"
              data-quiz-id="${quizId}"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.7"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M12 20H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h11"/>
                <path d="m16 3 5 5"/>
                <path d="m10 14 1-5 7-7 5 5-7 7-6 1z"/>
              </svg>
              <span>Edit</span>
            </button>

            <button
              type="button"
              class="my-quiz-dropdown-item"
              data-action="delete"
              data-quiz-id="${quizId}"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.7"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M3 6h18"/>
                <path d="M8 6V3h8v3"/>
                <path d="m5 6 1 15h12l1-15"/>
                <path d="M10 10v7"/>
                <path d="M14 10v7"/>
              </svg>
              <span>Delete</span>
            </button>
          </div>

        </div>
      </div>

      <div class="discover-card-content">

        <span class="discover-card-category">
          ${escapeHtml(quiz.category)}
        </span>

        <h3 class="discover-card-title">
          ${escapeHtml(quiz.title)}
        </h3>

        <div
          class="discover-card-rating"
          aria-label="Rating: ${escapeHtml(quiz.rating)} out of 5"
        >
          ${Array.from(
            { length: 5 },
            (_, index) => `
              <span class="${index < quiz.rating ? 'filled' : ''}">
                ★
              </span>
            `
          ).join('')}
        </div>

        <a href="/quiz" class="discover-card-start">
          Start
        </a>

      </div>
    </article>
  `;
}
