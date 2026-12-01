export function renderDashboardLogout() {
  return `
    <div class="dashboard-logout-overlay">

      <section
        class="dashboard-logout-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dashboard-logout-title"
        aria-describedby="dashboard-logout-description"
      >

        <button
          type="button"
          class="dashboard-logout-close"
          aria-label="Close modal"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M6 6L18 18M18 6L6 18"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
            />
          </svg>
        </button>

        <h2
          class="dashboard-logout-title"
          id="dashboard-logout-title"
        >
          Log out
        </h2>

        <p
          class="dashboard-logout-description"
          id="dashboard-logout-description"
        >
          Are you sure you want to log out of your account?
        </p>

        <button
          type="button"
          class="dashboard-logout-confirm"
        >
          Log out
        </button>

        <button
          type="button"
          class="dashboard-logout-cancel"
        >
          Cancel
        </button>

      </section>

    </div>
  `;
}
