import { renderDashboardHeader } from '../components/dashboard-header.js';
import { renderDashboardQuizCard } from '../components/dashboard-quiz-card.js';
import '../dashboard.css';

export function renderDashboardPassed() {
  return `
    <div class="dashboard-page">

      ${renderDashboardHeader('home')}

      <main class="dashboard-main">

        <div class="dashboard-heading">

          <h1 class="dashboard-title">
            Last passed quizzes
          </h1>

          <a href="/create-quiz" class="dashboard-create-button">
            <span class="dashboard-create-icon">+</span>
            <span>Create quiz</span>
          </a>

        </div>

        <div class="dashboard-passed-grid">

          ${Array.from({ length: 8 }, () => renderDashboardQuizCard()).join('')}

        </div>

        <div class="dashboard-load-more-wrapper">

          <button
            type="button"
            class="dashboard-load-more"
          >
            Load more
          </button>

        </div>

      </main>

    </div>
  `;
}
