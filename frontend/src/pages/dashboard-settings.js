import { renderDashboardHeader } from '../components/dashboard-header.js';
import { getUserProfile, getUserInitial } from '../data/user-profile.js';

import '../dashboard.css';

export function renderDashboardSettings() {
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

      ${renderDashboardHeader('settings')}

      <main class="dashboard-main dashboard-settings-main">

        <a href="/dashboard" class="dashboard-settings-back">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M20 12H4M4 12L10 6M4 12L10 18"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          Back
        </a>

        <h1 class="dashboard-title dashboard-settings-title">
          Settings
        </h1>

        <section class="dashboard-settings-card">

          <form class="dashboard-settings-form">

            <div class="dashboard-settings-user">

              <div class="dashboard-settings-avatar">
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

              <label
                for="dashboard-avatar-input"
                class="dashboard-settings-avatar-add"
                aria-label="Change profile photo"
              >
                +
              </label>

              <input
                type="file"
                id="dashboard-avatar-input"
                accept="image/png,image/jpeg,image/webp,image/gif"
                hidden
              />

            </div>

            <div class="dashboard-settings-fields">

              <input
                type="text"
                name="name"
                class="dashboard-settings-input"
                value="${escapeHtml(profile.name)}"
                placeholder="Name"
                aria-label="Name"
                autocomplete="given-name"
                required
              />

              <input
                type="email"
                name="email"
                class="dashboard-settings-input"
                value="${escapeHtml(profile.email)}"
                placeholder="Email"
                aria-label="Email"
                autocomplete="email"
                required
              />

              <div class="dashboard-settings-password">

                <input
                  type="password"
                  name="password"
                  class="dashboard-settings-input"
                  placeholder="••••••••••••"
                  aria-label="New password"
                  autocomplete="new-password"
                />

                <button
                  type="button"
                  class="dashboard-settings-password-toggle"
                  aria-label="Show password"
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
                    <path d="M3 3L21 21"/>
                    <path d="M10.6 10.7a2 2 0 0 0 2.7 2.7"/>
                    <path d="M9.9 5.2A11 11 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3 3.8"/>
                    <path d="M6.2 6.2C3.5 8.1 2 12 2 12s4 7 10 7a10 10 0 0 0 5.8-1.8"/>
                  </svg>
                </button>

              </div>

            </div>

            <button
              type="submit"
              class="dashboard-settings-save"
            >
              Save
            </button>

          </form>

        </section>

      </main>

    </div>
  `;
}
