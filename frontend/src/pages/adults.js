import { isFavoriteQuiz } from '../data/favorites.js';
const adultQuizzes = [
  { id: 1, title: 'General Science', users: 485 },
  { id: 'adult-movies', title: 'Movies', users: 485 },
  { id: 'adult-history', title: 'History', users: 485 },
  { id: 'adult-geography', title: 'Geography', users: 485 },
  { id: 'adult-literature', title: 'Literature', users: 485 },
  { id: 'adult-technology', title: 'Technology', users: 485 },
  { id: 'adult-music', title: 'Music', users: 485 },
];

function renderQuizCard({ id, title, users }, index) {
  const isFavorite = isFavoriteQuiz(id);
  return `
    <article class="quiz-card" ${index >= 3 ? 'hidden' : ''}>
      <div class="card-top">
        <div class="card-users">
          <span class="card-users-icon" aria-hidden="true"></span>
          <span class="users-count">${users}</span>
        </div>
        <button
  type="button"
  class="card-heart"
  data-quiz-id="${id}"
  aria-label="Add to favorites"
  aria-pressed="false"
>
  <span class="card-heart-icon" aria-hidden="true"></span>
</button>
      </div>

      <div class="card-content">
        <span class="card-theme">Themes</span>
        <h3>${title}</h3>
        <div class="card-stars" aria-label="Rating 4 out of 5">
          <span class="star-icon"></span>
          <span class="star-icon"></span>
          <span class="star-icon"></span>
          <span class="star-icon"></span>
          <span class="star-icon is-dim"></span>
        </div>
        </div>
      <a href="/quiz" class="btn-start">Start</a>
    </article>
  `;
}

export function renderAdults() {
  return `
    <header class="header">
      <a href="/" class="logo">QuizMaster</a>

      <nav class="main-nav" aria-label="Main navigation">
        <a href="/adults">For Adults</a>
        <a href="/children">For Children</a>
      </nav>

      <nav class="auth-nav" aria-label="Account">
        <button class="btn-register">Register</button>
        <button class="btn-login">Login</button>
      </nav>
      <button
  class="mobile-menu-toggle"
  type="button"
  aria-label="Open menu"
  aria-expanded="false"
  aria-controls="mobile-menu"
  hidden
>
  <svg
    width="32"
    height="32"
    viewBox="0 0 32 32"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M4 7H28M4 13H28M4 19H28M4 25H28"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
    />
  </svg>
</button>

    </header>
<div class="mobile-menu" id="mobile-menu" hidden>
  <div class="mobile-menu-header">
    <a href="/" class="logo">QuizMaster</a>

    <button
      class="mobile-menu-close"
      type="button"
      aria-label="Close menu"
    >
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M8 8L24 24M24 8L8 24"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
        />
      </svg>
    </button>
  </div>

  <nav class="mobile-menu-nav" aria-label="Mobile navigation">
    <a href="/adults">For Adults</a>
    <a href="/children">For Children</a>
  </nav>

  <div class="mobile-menu-auth">
    <button class="btn-register" type="button">Register</button>
    <button class="btn-login" type="button">Login</button>
  </div>
</div>

    <!-- MAIN PAGE -->
    <main class="main-page category-page">
      <section class="category-section">
        <div class="category-header">
          <h1>For Adults</h1>
          <p>
            Explore quizzes designed for adults. Choose a quiz from various
            topics and test your knowledge right now!
          </p>
        </div>

        <div class="quiz-grid">
          <div class="create-quiz-card">
            <button type="button" class="btn-create-quiz">
              <span class="plus-circle" aria-hidden="true">+</span>
              <span>Create quiz</span>
            </button>
          </div>

          ${adultQuizzes.map(renderQuizCard).join('')}
        </div>

        <div class="load-more-wrapper">
          <button type="button" class="btn-load-more">Load more</button>
        </div>
      </section>
    </main>
  `;
}
