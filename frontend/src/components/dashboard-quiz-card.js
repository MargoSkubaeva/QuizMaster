import starIcon from '../assets/icons/star.svg';
export function renderDashboardQuizCard() {
  return `
    <article class="dashboard-quiz-card">

      <div class="dashboard-card-top">

        <div class="dashboard-card-users">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M22 21v-2a4 4 0 0 0-3-3.87"/>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>

          <span>485</span>
        </div>

        <button
          type="button"
          class="dashboard-card-favorite"
          aria-label="Add to favorites"
          aria-pressed="false"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z"/>
          </svg>
        </button>

      </div>

      <div class="dashboard-card-content">

        <span class="dashboard-card-category">
          Themes
        </span>

        <h3 class="dashboard-card-title">
          General Science
        </h3>

            <div
          class="dashboard-card-rating"
          aria-label="Rating: 4 out of 5"
        >
          <img src="${starIcon}" alt="" />
          <img src="${starIcon}" alt="" />
          <img src="${starIcon}" alt="" />
          <img src="${starIcon}" alt="" />
          <img class="dashboard-star-empty" src="${starIcon}" alt="" />
        </div>

        <p class="dashboard-card-result">
          Correct answers: <strong>8/10</strong>
        </p>

        <a href="/quiz" class="dashboard-card-pass">
          Pass again
        </a>

      </div>

    </article>
  `;
}
