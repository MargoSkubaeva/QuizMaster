import { getUserProfile, getUserInitial } from '../data/user-profile.js';

export function renderDashboardHeader(activePage = 'home') {
  const profile = getUserProfile();

  const navigation = [
    { id: 'home', label: 'Home', href: '/dashboard' },
    { id: 'discover', label: 'Discover', href: '/discover' },
    { id: 'favorites', label: 'Favorite quize', href: '/favorites' },
    { id: 'my-quizzes', label: 'My quize', href: '/my-quizzes' },
  ];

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
    <header class="dashboard-header">

      <a href="/dashboard" class="dashboard-logo">
        QuizMaster
      </a>

      <nav class="dashboard-nav" aria-label="Dashboard navigation">
        ${navigation
          .map(
            (item) => `
              <a
                href="${item.href}"
                class="dashboard-nav-link ${
                  activePage === item.id ? 'is-active' : ''
                }"
                ${activePage === item.id ? 'aria-current="page"' : ''}
              >
                ${item.label}
              </a>
            `
          )
          .join('')}
      </nav>

            <button
        class="mobile-menu-toggle dashboard-mobile-menu-toggle"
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

      <div class="dashboard-user">

        <button
          type="button"
          class="dashboard-user-button"
          aria-expanded="false"
          aria-controls="dashboard-user-menu"
        >
          <span class="dashboard-avatar">
            ${
              profile.avatar &&
              /^data:image\/(?:png|jpeg|webp|gif);base64,/i.test(profile.avatar)
                ? `<img src="${escapeHtml(
                    profile.avatar
                  )}" alt="Profile photo" />`
                : escapeHtml(getUserInitial(profile.name))
            }
          </span>

          <span class="dashboard-user-name">
            ${escapeHtml(profile.name)}
          </span>

          <svg
            class="dashboard-chevron"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M6 9L12 15L18 9"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </button>

        <div
          class="dashboard-user-menu"
          id="dashboard-user-menu"
          hidden
        >
          <a href="/settings" class="dashboard-menu-item">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="8"/>
              <circle cx="12" cy="12" r="3"/>
              <path d="M12 1V4 M12 20V23 M1 12H4 M20 12H23"/>
            </svg>
            Settings
          </a>

          <button
            type="button"
            class="dashboard-menu-item dashboard-logout-button"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M10 4H4V20H10"/>
              <path d="M9 12H21"/>
              <path d="M17 8L21 12L17 16"/>
            </svg>
            Log out
          </button>
        </div>

      </div>

    </header>
        <div class="mobile-menu dashboard-mobile-menu" id="mobile-menu" hidden>
      <div class="mobile-menu-header">
        <a href="/dashboard" class="logo">QuizMaster</a>

        <button
          class="mobile-menu-close"
          type="button"
          aria-label="Close menu"
        >
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <path
              d="M8 8L24 24M24 8L8 24"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
            />
          </svg>
        </button>
      </div>

      <nav class="mobile-menu-nav" aria-label="Dashboard mobile navigation">
        <a href="/dashboard">Home</a>
        <a href="/discover">Discover</a>
        <a href="/favorites">Favorite quize</a>
        <a href="/my-quizzes">My quize</a>
        <a href="/settings">Settings</a>
        <button type="button" class="dashboard-logout-button">
          Log out
        </button>
      </nav>
    </div>
  `;
}
