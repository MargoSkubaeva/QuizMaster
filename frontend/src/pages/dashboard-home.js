import { renderDashboardHeader } from '../components/dashboard-header.js';
import { renderDashboardQuizCard } from '../components/dashboard-quiz-card.js';
import { getUserProfile, getUserInitial } from '../data/user-profile.js';

import '../dashboard.css';

export function renderDashboardHome() {
  const profile = getUserProfile();

  const escapeHtml = (value) =>
    String(value ?? '').replace(
      /[&<>"']/g,
      (char) =>
        ({
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;',
        }[char])
    );

  return `
    <div class="dashboard-page">

      ${renderDashboardHeader('home')}

      <main class="dashboard-main">

        <div class="dashboard-heading">

          <h1 class="dashboard-title">Home</h1>

          <a href="/create-quiz" class="dashboard-create-button">
            <span class="dashboard-create-icon">+</span>
            <span>Create quiz</span>
          </a>

        </div>

        <div class="dashboard-content">

          <aside class="dashboard-profile-card">

            <div class="dashboard-profile-user">

              <div class="dashboard-profile-avatar">
                ${
                  profile.avatar &&
                  /^data:image\/(?:png|jpeg|webp|gif);base64,/i.test(
                    profile.avatar
                  )
                    ? `<img src="${escapeHtml(
                        profile.avatar
                      )}" alt="Profile photo" />`
                    : escapeHtml(getUserInitial(profile.name))
                }
              </div>

              <h2 class="dashboard-profile-name">
                ${escapeHtml(profile.name)}
              </h2>

            </div>

            <div class="dashboard-profile-stats">

              <div class="dashboard-stat">
                <span class="dashboard-stat-label">
                  Passed quizzes
                </span>
                <strong class="dashboard-stat-value">34</strong>
              </div>

              <div class="dashboard-stat-divider"></div>

              <div class="dashboard-stat">
                <span class="dashboard-stat-label">
                  Average success
                </span>
                <strong class="dashboard-stat-value">84%</strong>
              </div>

            </div>

          </aside>

          <section class="dashboard-passed-section">

            <div class="dashboard-section-heading">
              <h2>Last passed quizzes</h2>
              <a href="/passed-quizzes">See all</a>
            </div>

            <div class="dashboard-quiz-grid">

              ${renderDashboardQuizCard()}
              ${renderDashboardQuizCard()}
              ${renderDashboardQuizCard()}

            </div>

          </section>

        </div>

      </main>

    </div>
  `;
}
