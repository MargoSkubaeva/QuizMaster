import './style.css';

import { renderHome } from './pages/home.js';
import { renderAdults } from './pages/adults.js';
import { renderChildren } from './pages/children.js';
import { renderDashboardHome } from './pages/dashboard-home.js';
import { renderDashboardPassed } from './pages/dashboard-passed.js';
import { renderDashboardQuizCard } from './components/dashboard-quiz-card.js';
import { renderDashboardSettings } from './pages/dashboard-settings.js';
import { saveUserProfile } from './data/user-profile.js';
import { renderDashboardLogout } from './modals/dashboard-logout.js';
import { renderDiscover, initDiscoverPage } from './pages/discover.js';
import {
  renderFavoriteQuizzes,
  initFavoriteQuizzesPage,
} from './pages/favorite-quizzes.js';
import { toggleFavoriteQuiz } from './data/favorites.js';
import { renderMyQuizzes, initMyQuizzesPage } from './pages/my-quizzes.js';
import { renderCreateQuiz, initCreateQuizPage } from './pages/create-quiz.js';

import {
  renderQuiz,
  renderQuizQuestion,
  renderQuizResults,
  renderQuizReview,
  renderQuizThankYou,
} from './pages/quiz.js';

import { quizQuestions } from './data/quiz-questions.js';
import { renderLogin } from './modals/login.js';
import { renderRegister } from './modals/register.js';
import { renderRestorePassword } from './modals/restore-password.js';
import { renderRestorePasswordDone } from './modals/restore-password-done.js';
import { renderNewPassword } from './modals/new-password.js';
import './mobile.css';

// Pages and routes
const routes = {
  '/': renderHome,
  '/adults': renderAdults,
  '/children': renderChildren,
  '/quiz': renderQuiz,
  '/dashboard': renderDashboardHome,
  '/passed-quizzes': renderDashboardPassed,
  '/settings': renderDashboardSettings,
  '/discover': renderDiscover,
  '/favorites': renderFavoriteQuizzes,
  '/my-quizzes': renderMyQuizzes,
  '/create-quiz': renderCreateQuiz,
};

// Render the current page
function renderPage() {
  stopQuizTimer();

  const path = window.location.pathname;
  const page = routes[path] || renderHome;

  document.querySelector('#app').innerHTML = page();
  initMobileNavigation();

  if (path === '/discover') {
    initDiscoverPage();
  }

  if (path === '/favorites') {
    initFavoriteQuizzesPage();
  }

  if (path === '/my-quizzes') {
    initMyQuizzesPage();
  }

  if (path === '/create-quiz') {
    initCreateQuizPage();
  }
  const navLinks = document.querySelectorAll('.main-nav a');

  navLinks.forEach((link) => {
    const isActive = link.getAttribute('href') === path;

    link.classList.toggle('active', isActive);

    if (isActive) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

// Navigation without page reload
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href]');

  if (!link) return;

  const url = new URL(link.href);

  if (url.origin !== window.location.origin) return;
  if (!routes[url.pathname]) return;

  event.preventDefault();

  window.history.pushState({}, '', url.pathname);
  renderPage();
  window.scrollTo(0, 0);
});

// Dashboard user dropdown
document.addEventListener('click', (event) => {
  const userButton = document.querySelector('.dashboard-user-button');

  const userMenu = document.querySelector('#dashboard-user-menu');

  if (!userButton || !userMenu) return;

  if (event.target.closest('.dashboard-user-button')) {
    const isOpen = userButton.getAttribute('aria-expanded') === 'true';

    userButton.setAttribute('aria-expanded', String(!isOpen));

    userMenu.hidden = isOpen;

    return;
  }

  if (!event.target.closest('.dashboard-user')) {
    userButton.setAttribute('aria-expanded', 'false');
    userMenu.hidden = true;
  }
});

// Close dashboard dropdown with Escape
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;

  const userButton = document.querySelector('.dashboard-user-button');

  const userMenu = document.querySelector('#dashboard-user-menu');

  if (!userButton || !userMenu || userMenu.hidden) return;

  userButton.setAttribute('aria-expanded', 'false');
  userMenu.hidden = true;
  userButton.focus();
});

// Browser back and forward
window.addEventListener('popstate', () => {
  renderPage();
  closeAuthModal();

  if (window.location.pathname === '/reset-password') {
    openAuthModal('new-password');
  }
});

// Close authentication modals
function closeAuthModal() {
  document.querySelector('#login-modal')?.remove();
  document.querySelector('#register-modal')?.remove();
  document.querySelector('#restore-password-modal')?.remove();
  document.querySelector('#restore-password-done-modal')?.remove();
  document.querySelector('#new-password-modal')?.remove();
}

// Open the requested authentication modal
function openAuthModal(type) {
  closeAuthModal();

  let modal;

  if (type === 'register') {
    modal = renderRegister();
  } else if (type === 'restore') {
    modal = renderRestorePassword();
  } else if (type === 'restore-done') {
    modal = renderRestorePasswordDone();
  } else if (type === 'new-password') {
    modal = renderNewPassword();
  } else {
    modal = renderLogin();
  }

  document.body.insertAdjacentHTML('beforeend', modal);
}

// Update password validation state
function updatePasswordFeedback(form, state, message) {
  const repeatInput = form.querySelector('#repeat-password');
  const feedback = form.querySelector('#password-feedback');

  if (!repeatInput || !feedback) return;

  const feedbackText = feedback.querySelector('.password-feedback-text');
  const feedbackIcon = feedback.querySelector('.password-feedback-icon');

  const passwordField = repeatInput.closest('.password-field');
  const toggleButton = passwordField?.querySelector('.password-toggle');
  const toggleIcon = toggleButton?.querySelector('img');

  repeatInput.classList.remove('is-error', 'is-success');
  feedback.classList.remove('is-error', 'is-success');

  if (feedbackText) {
    feedbackText.textContent = message;
  }

  // The status icon appears inside the input instead of the eye.
  if (feedbackIcon) {
    feedbackIcon.style.display = 'none';
  }

  if (state === 'is-error') {
    repeatInput.classList.add('is-error');
    feedback.classList.add('is-error');

    if (toggleIcon && toggleButton) {
      toggleIcon.src = feedback.dataset.errorIcon;
      toggleButton.disabled = true;
      toggleButton.setAttribute('aria-label', 'Passwords do not match');
    }
  } else if (state === 'is-success') {
    repeatInput.classList.add('is-success');
    feedback.classList.add('is-success');

    if (toggleIcon && toggleButton) {
      toggleIcon.src = feedback.dataset.successIcon;
      toggleButton.disabled = true;
      toggleButton.setAttribute('aria-label', 'Passwords match');
    }
  } else {
    // Restore the eye icon when the user edits a password.
    if (toggleIcon && toggleButton) {
      const isVisible = repeatInput.type === 'text';

      toggleIcon.src = isVisible
        ? toggleButton.dataset.eye
        : toggleButton.dataset.eyeOff;

      toggleButton.disabled = false;

      toggleButton.setAttribute(
        'aria-label',
        isVisible ? 'Hide password' : 'Show password'
      );
    }
  }

  repeatInput.setAttribute('aria-invalid', String(state === 'is-error'));
}

// Handle modal buttons
document.addEventListener('click', (event) => {
  // Show or hide password
  const passwordToggle = event.target.closest('.password-toggle');

  if (passwordToggle) {
    if (passwordToggle.disabled) return;

    const passwordInput = passwordToggle
      .closest('.password-field')
      ?.querySelector('input');

    if (!passwordInput) return;

    const isPasswordVisible = passwordInput.type === 'text';

    passwordInput.type = isPasswordVisible ? 'password' : 'text';

    const icon = passwordToggle.querySelector('img');

    if (icon) {
      icon.src = isPasswordVisible
        ? passwordToggle.dataset.eyeOff
        : passwordToggle.dataset.eye;
    }

    passwordToggle.setAttribute(
      'aria-label',
      isPasswordVisible ? 'Show password' : 'Hide password'
    );

    passwordToggle.setAttribute('aria-pressed', String(!isPasswordVisible));

    return;
  }

  // Open Login
  if (event.target.closest('.header .btn-login, .mobile-menu .btn-login')) {
    openAuthModal('login');
    return;
  }

  // Open Register
  if (
    event.target.closest('.header .btn-register, .mobile-menu .btn-register')
  ) {
    openAuthModal('register');
    return;
  }

  // Open Restore password
  if (event.target.closest('.auth-restore')) {
    openAuthModal('restore');
    return;
  }

  // Return from Restore password to Login
  if (event.target.closest('.restore-back')) {
    openAuthModal('login');
    return;
  }

  // Switch between Login and Register
  const switchButton = event.target.closest('.auth-switch');

  if (switchButton) {
    const currentModal = switchButton.closest('.modal-overlay');

    if (currentModal?.id === 'login-modal') {
      openAuthModal('register');
    } else if (currentModal?.id === 'register-modal') {
      openAuthModal('login');
    }

    return;
  }

  // Return to the main page
  if (event.target.closest('.restore-main-page')) {
    closeAuthModal();

    window.history.pushState({}, '', '/');
    renderPage();
    window.scrollTo(0, 0);

    return;
  }

  // Close modal
  if (
    event.target.closest('.modal-close') ||
    event.target.classList.contains('modal-overlay')
  ) {
    closeAuthModal();
  }
});

// Close modal with Escape
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeAuthModal();
  }
});

// Reset validation when either password changes
document.addEventListener('input', (event) => {
  const form = event.target.closest('.new-password-form');

  if (!form) return;

  if (
    event.target.matches('#new-password') ||
    event.target.matches('#repeat-password')
  ) {
    updatePasswordFeedback(form, '', '');
  }
});

// Handle authentication forms
document.addEventListener('submit', (event) => {
  // Login and Register
  if (event.target.matches('.login-form, .register-form')) {
    event.preventDefault();
    return;
  }

  // Restore password
  if (event.target.matches('.restore-password-form')) {
    event.preventDefault();

    if (!event.target.reportValidity()) return;

    // Frontend demonstration only
    // No email is actually sent
    openAuthModal('restore-done');

    return;
  }

  // New password
  if (event.target.matches('.new-password-form')) {
    event.preventDefault();

    const form = event.target;

    if (!form.reportValidity()) return;

    const password = form.querySelector('#new-password').value;
    const repeatPassword = form.querySelector('#repeat-password').value;

    if (password !== repeatPassword) {
      updatePasswordFeedback(form, 'is-error', 'Passwords do not match');

      return;
    }

    updatePasswordFeedback(form, 'is-success', 'Passwords match');

    // Actual password reset requires backend integration
  }
});

// =============================
// QUIZ FUNCTIONALITY
// =============================

// Enable the quiz Start button when a name is entered
document.addEventListener('input', (event) => {
  if (!event.target.matches('#quiz-player-name')) return;

  const form = event.target.closest('.quiz-start-form');
  const startButton = form.querySelector('.quiz-start-button');

  startButton.disabled = event.target.value.trim() === '';
});

// Quiz state
let currentQuestionIndex = 0;
let quizPlayerName = '';
let selectedAnswers = {};
let quizRating = 0;

// Quiz timer state
const QUIZ_DURATION = 105;

let quizTimeLeft = QUIZ_DURATION;
let quizTimerId = null;
let quizDeadline = 0;

// Update timer display
function updateQuizTimer() {
  const timer = document.querySelector('#quiz-time');

  if (!timer) return;

  const minutes = Math.floor(quizTimeLeft / 60);
  const seconds = quizTimeLeft % 60;

  timer.textContent = `${minutes}:${String(seconds).padStart(2, '0')}`;

  timer.classList.toggle('is-warning', quizTimeLeft <= 10);
}

// Stop the timer
function stopQuizTimer() {
  clearInterval(quizTimerId);
  quizTimerId = null;
}

// Start the timer
function startQuizTimer() {
  stopQuizTimer();

  quizTimeLeft = QUIZ_DURATION;
  quizDeadline = Date.now() + QUIZ_DURATION * 1000;

  updateQuizTimer();

  quizTimerId = setInterval(() => {
    if (!document.querySelector('.quiz-question-panel')) {
      stopQuizTimer();
      return;
    }

    quizTimeLeft = Math.max(0, Math.ceil((quizDeadline - Date.now()) / 1000));

    updateQuizTimer();

    if (quizTimeLeft === 0) {
      stopQuizTimer();
      showQuizResults();
    }
  }, 250);
}

// Display the current question
function showQuizQuestion() {
  const quizMain = document.querySelector('.quiz-main');

  if (!quizMain) return;

  quizMain.querySelector('.quiz-start-panel')?.remove();
  quizMain.querySelector('.quiz-question-panel')?.remove();
  quizMain.querySelector('.quiz-results-panel')?.remove();
  quizMain.querySelector('.quiz-back-link')?.remove();

  quizMain.insertAdjacentHTML(
    'beforeend',
    renderQuizQuestion(
      quizQuestions[currentQuestionIndex],
      currentQuestionIndex,
      quizQuestions.length
    )
  );

  restoreQuizAnswer();
  updateQuizTimer();
}

// Start the quiz
document.addEventListener('submit', (event) => {
  if (!event.target.matches('.quiz-start-form')) return;

  event.preventDefault();

  const playerName = event.target
    .querySelector('#quiz-player-name')
    .value.trim();

  if (!playerName) return;

  quizPlayerName = playerName;
  currentQuestionIndex = 0;
  selectedAnswers = {};
  quizRating = 0;
  quizTimeLeft = QUIZ_DURATION;

  showQuizQuestion();
  startQuizTimer();
});

// Restore a previously selected answer
function restoreQuizAnswer() {
  const selectedAnswer = selectedAnswers[currentQuestionIndex];

  if (selectedAnswer === undefined) return;

  const question = quizQuestions[currentQuestionIndex];
  const panel = document.querySelector('.quiz-question-panel');

  if (!panel) return;

  const answers = panel.querySelectorAll('.quiz-answer');
  const nextButton = panel.querySelector('.quiz-next-button');

  answers.forEach((button) => {
    const answerIndex = Number(button.dataset.answer);

    if (answerIndex === selectedAnswer) {
      button.classList.add(
        selectedAnswer === question.correctAnswer
          ? 'is-correct'
          : 'is-incorrect'
      );
    }

    button.disabled = true;
  });

  nextButton.disabled = false;
}

// Calculate and display quiz results
function showQuizResults() {
  stopQuizTimer();

  const quizMain = document.querySelector('.quiz-main');

  if (!quizMain) return;

  const correctAnswers = quizQuestions.reduce((score, question, index) => {
    return score + (selectedAnswers[index] === question.correctAnswer ? 1 : 0);
  }, 0);

  quizMain.querySelector('.quiz-question-panel')?.remove();
  quizMain.querySelector('.quiz-back-link')?.remove();

  quizMain.insertAdjacentHTML(
    'beforeend',
    renderQuizResults(correctAnswers, quizQuestions.length)
  );
}

// Update quiz rating
function updateQuizRating(rating) {
  quizRating = rating;

  const stars = document.querySelectorAll('.quiz-rating-star');

  stars.forEach((star) => {
    const starValue = Number(star.dataset.rating);

    star.classList.toggle('is-active', starValue <= quizRating);

    star.setAttribute('aria-pressed', String(starValue === quizRating));
  });
}

// Handle quiz interactions
document.addEventListener('click', (event) => {
  // Select an answer
  const answer = event.target.closest('.quiz-answer');

  if (answer) {
    if (answer.disabled) return;

    selectedAnswers[currentQuestionIndex] = Number(answer.dataset.answer);

    restoreQuizAnswer();

    return;
  }

  // Next question or quiz results
  const nextButton = event.target.closest('.quiz-next-button');

  if (nextButton) {
    if (nextButton.disabled) return;

    if (currentQuestionIndex < quizQuestions.length - 1) {
      currentQuestionIndex += 1;

      showQuizQuestion();
    } else {
      showQuizResults();
    }

    return;
  }

  // Previous question
  const prevButton = event.target.closest('.quiz-prev-button');

  if (prevButton) {
    if (currentQuestionIndex > 0) {
      currentQuestionIndex -= 1;

      showQuizQuestion();
    }

    return;
  }

  // Rate the quiz
  const ratingStar = event.target.closest('.quiz-rating-star');

  if (ratingStar) {
    updateQuizRating(Number(ratingStar.dataset.rating));

    return;
  }
});

// =============================
// QUIZ REVIEW
// =============================

// Display the quiz review form
function showQuizReview() {
  const quizMain = document.querySelector('.quiz-main');

  if (!quizMain) return;

  quizMain.querySelector('.quiz-results-panel')?.remove();
  quizMain.querySelector('.quiz-back-link')?.remove();

  quizMain.insertAdjacentHTML('beforeend', renderQuizReview());

  const nameInput = quizMain.querySelector('.quiz-review-name');

  if (nameInput) {
    nameInput.value = quizPlayerName;
  }

  updateQuizRating(quizRating);
}

// Display the thank you screen
function showQuizThankYou() {
  const quizMain = document.querySelector('.quiz-main');

  if (!quizMain) return;

  quizMain.querySelector('.quiz-review-panel')?.remove();

  quizMain.insertAdjacentHTML('beforeend', renderQuizThankYou());
}

// Open the review form
document.addEventListener('click', (event) => {
  const reviewButton = event.target.closest('.quiz-review-button');

  if (!reviewButton) return;

  showQuizReview();
});

// Handle quiz review submission
document.addEventListener('submit', (event) => {
  if (!event.target.matches('.quiz-review-form')) return;

  event.preventDefault();

  const form = event.target;

  if (!form.reportValidity()) return;

  const name = form.querySelector('.quiz-review-name').value.trim();

  const review = form.querySelector('.quiz-review-text').value.trim();

  if (!name || !review) {
    alert('Please complete all fields.');
    return;
  }

  if (quizRating === 0) {
    alert('Please rate the quiz.');
    return;
  }

  // Frontend demonstration only
  // Actual review submission requires backend integration

  showQuizThankYou();
});

// =============================
// INITIAL PAGE RENDER
// =============================

renderPage();

// Temporary route for testing New password
if (window.location.pathname === '/reset-password') {
  openAuthModal('new-password');
}

// Dashboard favorite button
document.addEventListener('click', (event) => {
  const favoriteButton = event.target.closest('.dashboard-card-favorite');

  if (!favoriteButton) return;

  const isFavorite = favoriteButton.classList.toggle('is-active');

  favoriteButton.setAttribute('aria-pressed', String(isFavorite));

  favoriteButton.setAttribute(
    'aria-label',
    isFavorite ? 'Remove from favorites' : 'Add to favorites'
  );
});

// Dashboard load more quizzes
document.addEventListener('click', (event) => {
  const loadMoreButton = event.target.closest('.dashboard-load-more');

  if (!loadMoreButton) return;

  const grid = document.querySelector('.dashboard-passed-grid');

  if (!grid) return;

  const newCards = Array.from({ length: 4 }, () =>
    renderDashboardQuizCard()
  ).join('');

  grid.insertAdjacentHTML('beforeend', newCards);
});

// Dashboard settings — password visibility
document.addEventListener('click', (event) => {
  const toggle = event.target.closest('.dashboard-settings-password-toggle');

  if (!toggle) return;

  const input = toggle
    .closest('.dashboard-settings-password')
    .querySelector('input');

  const isVisible = input.type === 'password';

  input.type = isVisible ? 'text' : 'password';

  toggle.setAttribute('aria-pressed', String(isVisible));

  toggle.setAttribute(
    'aria-label',
    isVisible ? 'Hide password' : 'Show password'
  );

  toggle.innerHTML = `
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
      ${
        isVisible
          ? `
            <path d="M2 12S6 5 12 5s10 7 10 7-4 7-10 7S2 12 2 12Z"/>
            <circle cx="12" cy="12" r="3"/>
          `
          : `
            <path d="M3 3L21 21"/>
            <path d="M10.6 10.7a2 2 0 0 0 2.7 2.7"/>
            <path d="M9.9 5.2A11 11 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3 3.8"/>
            <path d="M6.2 6.2C3.5 8.1 2 12 2 12s4 7 10 7a10 10 0 0 0 5.8-1.8"/>
          `
      }
    </svg>
  `;
});

// Dashboard settings — avatar upload
document.addEventListener('change', (event) => {
  const input = event.target;

  if (input.id !== 'dashboard-avatar-input') return;

  const file = input.files?.[0];

  if (!file) return;

  if (!file.type.startsWith('image/')) {
    alert('Please select an image.');
    input.value = '';
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    alert('Image size must not exceed 2 MB.');
    input.value = '';
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    const avatar = document.querySelector('.dashboard-settings-avatar');

    if (!avatar) return;

    const image = document.createElement('img');

    image.src = reader.result;
    image.alt = 'Profile photo';

    avatar.replaceChildren(image);
  };

  reader.readAsDataURL(file);
});

// Dashboard settings — save user profile
document.addEventListener('submit', (event) => {
  const form = event.target;

  if (!form.matches('.dashboard-settings-form')) return;

  event.preventDefault();

  const name = form.elements.name.value.trim();
  const email = form.elements.email.value.trim();
  const password = form.elements.password.value;

  const avatarImage = form.querySelector('.dashboard-settings-avatar img');

  const avatar = avatarImage ? avatarImage.getAttribute('src') : null;

  if (!name || !email) {
    alert('Please fill in all required fields.');
    return;
  }

  if (avatar && !/^data:image\/(?:png|jpeg|webp|gif);base64,/i.test(avatar)) {
    alert('Unsupported image format.');
    return;
  }

  try {
    saveUserProfile({
      name,
      email,
      avatar,
    });

    if (password) {
      alert('Profile saved. Password change requires backend integration.');
    }

    renderPage();
  } catch (error) {
    console.error('Failed to save profile:', error);
    alert('Failed to save profile. Please try again.');
  }
});

// Dashboard — Log out modal

function openDashboardLogout() {
  if (document.querySelector('.dashboard-logout-overlay')) {
    return;
  }

  const menu = document.querySelector('.dashboard-user-menu');
  const userButton = document.querySelector('.dashboard-user-button');

  if (menu) {
    menu.hidden = true;
  }

  if (userButton) {
    userButton.setAttribute('aria-expanded', 'false');
  }

  document.body.insertAdjacentHTML('beforeend', renderDashboardLogout());

  document.body.style.overflow = 'hidden';

  document.querySelector('.dashboard-logout-cancel')?.focus();
}

function closeDashboardLogout() {
  const overlay = document.querySelector('.dashboard-logout-overlay');

  if (!overlay) return;

  overlay.remove();

  document.body.style.overflow = '';

  document.querySelector('.dashboard-user-button')?.focus();
}

document.addEventListener('click', (event) => {
  if (event.target.closest('.dashboard-logout-button')) {
    openDashboardLogout();
    return;
  }

  if (
    event.target.closest('.dashboard-logout-close') ||
    event.target.closest('.dashboard-logout-cancel') ||
    event.target.matches('.dashboard-logout-overlay')
  ) {
    closeDashboardLogout();
    return;
  }

  if (event.target.closest('.dashboard-logout-confirm')) {
    closeDashboardLogout();

    window.history.pushState({}, '', '/');

    renderPage();

    window.scrollTo(0, 0);
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeDashboardLogout();
  }
});

window.addEventListener('popstate', closeDashboardLogout);

// Discover & Favorite — додавання / видалення з обраного
document.addEventListener('click', (event) => {
  const favBtn = event.target.closest('.discover-card-favorite, .card-heart');
  if (!favBtn) return;

  const quizId = favBtn.dataset.quizId || favBtn.dataset.favoriteId;
  if (!quizId) return;

  const isNowFav = toggleFavoriteQuiz(quizId);

  favBtn.classList.toggle('active', isNowFav);
  favBtn.setAttribute('aria-pressed', String(isNowFav));
  favBtn.setAttribute(
    'aria-label',
    isNowFav ? 'Remove from favorites' : 'Add to favorites'
  );

  const svg = favBtn.querySelector('svg');
  if (svg) {
    svg.setAttribute('fill', isNowFav ? '#ffffff' : 'none');
  }

  if (document.querySelector('.favorite-page') && !isNowFav) {
    favBtn.closest('.discover-quiz-card')?.remove();
    const grid = document.getElementById('favorite-quiz-grid');
    if (grid && !grid.children.length) {
      grid.innerHTML =
        '<p style="color: #999; grid-column: 1 / -1;">No favorite quizzes yet.</p>';
    }
  }
});

// Mobile navigation

function setMobileMenu(isOpen) {
  const menu = document.querySelector('#mobile-menu');
  const toggle = document.querySelector('.mobile-menu-toggle');

  if (!menu || !toggle) return;

  menu.hidden = !isOpen;
  toggle.setAttribute('aria-expanded', String(isOpen));

  if (isOpen) {
    menu.querySelector('.mobile-menu-close')?.focus();
  }
}

function initMobileNavigation() {
  const toggle = document.querySelector('.mobile-menu-toggle');

  if (!toggle) return;

  const isMobile = window.matchMedia('(max-width: 767px)').matches;

  toggle.hidden = !isMobile;

  if (!isMobile) {
    setMobileMenu(false);
  }
}

document.addEventListener('click', (event) => {
  if (event.target.closest('.mobile-menu-toggle')) {
    setMobileMenu(true);
    return;
  }

  if (event.target.closest('.mobile-menu-close')) {
    setMobileMenu(false);
    document.querySelector('.mobile-menu-toggle')?.focus();
    return;
  }

  if (
    event.target.closest('.mobile-menu-nav a') ||
    event.target.closest('.mobile-menu-auth button')
  ) {
    setMobileMenu(false);
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    const menu = document.querySelector('#mobile-menu');

    if (menu && !menu.hidden) {
      setMobileMenu(false);
      document.querySelector('.mobile-menu-toggle')?.focus();
    }
  }
});

window.addEventListener('resize', initMobileNavigation);

// Public category pages — Load more

document.addEventListener('click', (event) => {
  const button = event.target.closest('.btn-load-more');

  if (!button) return;

  const section = button.closest('.category-section');

  if (!section) return;

  const hiddenCards = [...section.querySelectorAll('.quiz-card[hidden]')];

  hiddenCards.slice(0, 4).forEach((card) => {
    card.hidden = false;
  });

  button.hidden = !section.querySelector('.quiz-card[hidden]');
});
