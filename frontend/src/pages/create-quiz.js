import { renderDashboardHeader } from '../components/dashboard-header.js';
import {
  getMyQuizzes,
  getMyQuizById,
  saveMyQuizzes,
} from '../data/my-quizzes.js';

import '../create-quiz.css';

let quizState = null;

const CARD_COLORS = {
  blue: '#dce8ff',
  purple: '#e6d9ff',
  pink: '#ffdce9',
};

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function createEmptyQuestion() {
  return {
    id: `question-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    type: 'multiple-choice',
    question: '',
    answers: ['', '', '', ''],
    correctAnswer: null,
    image: null,
  };
}

function createInitialState() {
  const params = new URLSearchParams(window.location.search);
  const editId = params.get('edit');
  const existingQuiz = editId ? getMyQuizById(editId) : null;

  const questions = Array.isArray(existingQuiz?.questions)
    ? existingQuiz.questions.map((question) => {
        const answers = Array.isArray(question.answers)
          ? question.answers.slice(0, 4).map((answer) => String(answer ?? ''))
          : [];

        while (answers.length < 4) {
          answers.push('');
        }

        return {
          id: question.id ?? `question-${Date.now()}-${Math.random()}`,
          type: question.type || 'multiple-choice',
          question: question.question || '',
          answers,
          correctAnswer:
            Number.isInteger(question.correctAnswer) &&
            question.correctAnswer >= 0 &&
            question.correctAnswer < 4
              ? question.correctAnswer
              : null,
          image: question.image || null,
        };
      })
    : [];

  return {
    quizId: existingQuiz?.id ?? null,
    existingQuiz,
    title: existingQuiz?.title ?? '',
    category: existingQuiz?.category ?? 'Themes',
    color: CARD_COLORS[existingQuiz?.color]
      ? existingQuiz.color
      : 'blue',
    questions: questions.length ? questions : [createEmptyQuestion()],
    currentQuestionIndex: 0,
  };
}

function renderQuestionList() {
  return quizState.questions
    .map(
      (_, index) => `
        <button
          type="button"
          class="create-quiz-question-item ${
            index === quizState.currentQuestionIndex ? 'active' : ''
          }"
          data-question-index="${index}"
        >
          <span class="question-item-number">${index + 1}</span>
          <span>Question ${index + 1}</span>
        </button>
      `
    )
    .join('');
}

function renderQuestionEditor() {
  const index = quizState.currentQuestionIndex;
  const question = quizState.questions[index];

  return `
    <div class="create-quiz-question-card"
      style="background-color: ${CARD_COLORS[quizState.color]};">

      <div class="create-quiz-question-card-header">
        <h2>Question ${index + 1}</h2>

        <button
          type="button"
          class="create-quiz-delete-question"
          ${quizState.questions.length === 1 ? 'disabled' : ''}
        >
          Delete question
        </button>
      </div>

      <div class="create-quiz-question-field">
        <label for="create-question-text">Question</label>
        <textarea
          id="create-question-text"
          data-question-index="${index}"
          placeholder="Enter your question"
          rows="3"
        >${escapeHtml(question.question)}</textarea>
      </div>

      <div class="create-quiz-image-field">
        <label for="create-question-image">Add image</label>

        <input
          type="file"
          id="create-question-image"
          data-question-index="${index}"
          accept="image/*"
        />

        ${
          question.image
            ? `
              <div class="create-quiz-image-preview">
                <img src="${escapeHtml(question.image)}" alt="Question image" />
                <button type="button" class="create-quiz-remove-image">
                  Remove image
                </button>
              </div>
            `
            : ''
        }
      </div>

      <div class="create-quiz-answers">
        <h3>Answer options</h3>

        ${question.answers
          .map(
            (answer, answerIndex) => `
              <div class="create-quiz-answer">
                <input
                  type="radio"
                  name="correct-answer"
                  value="${answerIndex}"
                  data-question-index="${index}"
                  aria-label="Mark answer ${String.fromCharCode(65 + answerIndex)} as correct"
                  ${question.correctAnswer === answerIndex ? 'checked' : ''}
                />

                <span>${String.fromCharCode(65 + answerIndex)}</span>

                <input
                  type="text"
                  value="${escapeHtml(answer)}"
                  data-question-index="${index}"
                  data-answer-index="${answerIndex}"
                  placeholder="Enter answer"
                  aria-label="Answer ${String.fromCharCode(65 + answerIndex)}"
                />
              </div>
            `
          )
          .join('')}
      </div>
    </div>
  `;
}

function renderSettings() {
  return `
    <aside class="create-quiz-settings">
      <h2>Settings</h2>

      <div class="create-quiz-color-settings">
        <h3>Card color</h3>

        <div class="create-quiz-color-options">
          ${Object.keys(CARD_COLORS)
            .map(
              (color) => `
                <button
                  type="button"
                  class="create-quiz-color-option color-${color} ${
                    quizState.color === color ? 'active' : ''
                  }"
                  data-color="${color}"
                  aria-label="${color} color"
                  aria-pressed="${quizState.color === color}"
                ></button>
              `
            )
            .join('')}
        </div>
      </div>
    </aside>
  `;
}

function renderLayout() {
  return `
    <div class="create-quiz-layout">

      <aside class="create-quiz-questions">
        <h2>Questions</h2>

        <div class="create-quiz-question-list">
          ${renderQuestionList()}
        </div>

        <button type="button" class="create-quiz-add-question">
          <span>+</span>
          Add question
        </button>
      </aside>

      <section class="create-quiz-editor">

        <div class="create-quiz-title-field">
          <label for="create-quiz-title">Quiz title</label>
          <input
            type="text"
            id="create-quiz-title"
            value="${escapeHtml(quizState.title)}"
            placeholder="Enter quiz title"
          />
        </div>

        ${renderQuestionEditor()}

      </section>

      ${renderSettings()}

    </div>
  `;
}

export function renderCreateQuiz() {
  quizState = createInitialState();

  return `
    <div class="dashboard-page create-quiz-page">

      ${renderDashboardHeader('my-quizzes')}

      <main class="dashboard-main create-quiz-main">

        <div class="create-quiz-heading">
          <h1 class="dashboard-title">Create quiz</h1>

          <button type="button" class="create-quiz-save">
            Save quiz
          </button>
        </div>

        ${renderLayout()}

      </main>
    </div>
  `;
}

function refreshLayout(root) {
  const layout = root.querySelector('.create-quiz-layout');

  if (layout) {
    layout.outerHTML = renderLayout();
  }
}

function saveQuiz(root) {
  if (!quizState.title.trim()) {
    alert('Please enter a quiz title.');
    root.querySelector('#create-quiz-title')?.focus();
    return;
  }

  for (let index = 0; index < quizState.questions.length; index += 1) {
    const question = quizState.questions[index];

    if (!question.question.trim()) {
      alert(`Please enter the text for Question ${index + 1}.`);
      quizState.currentQuestionIndex = index;
      refreshLayout(root);
      root.querySelector('#create-question-text')?.focus();
      return;
    }

    if (question.answers.some((answer) => !answer.trim())) {
      alert(`Please fill in all four answers for Question ${index + 1}.`);
      quizState.currentQuestionIndex = index;
      refreshLayout(root);
      root.querySelector(
        `[data-answer-index="${question.answers.findIndex((answer) => !answer.trim())}"]`
      )?.focus();
      return;
    }

    if (question.correctAnswer === null) {
      alert(`Please select the correct answer for Question ${index + 1}.`);
      quizState.currentQuestionIndex = index;
      refreshLayout(root);
      return;
    }
  }

  const savedQuiz = {
    id: quizState.quizId || `quiz-${Date.now()}`,
    title: quizState.title.trim(),
    category: quizState.category,
    users: quizState.existingQuiz?.users ?? 0,
    rating: quizState.existingQuiz?.rating ?? 0,
    color: quizState.color,
    questions: quizState.questions.map((question, index) => ({
      id: index + 1,
      type: 'multiple-choice',
      question: question.question.trim(),
      answers: question.answers.map((answer) => answer.trim()),
      correctAnswer: question.correctAnswer,
      image: question.image,
    })),
  };

  try {
    const quizzes = getMyQuizzes();
    const existingIndex = quizzes.findIndex(
      (quiz) => String(quiz.id) === String(savedQuiz.id)
    );

    if (existingIndex >= 0) {
      quizzes[existingIndex] = savedQuiz;
    } else {
      quizzes.push(savedQuiz);
    }

    saveMyQuizzes(quizzes);

    alert('Quiz saved successfully!');

    window.history.pushState({}, '', '/my-quizzes');
    window.dispatchEvent(new PopStateEvent('popstate'));
    window.scrollTo(0, 0);
  } catch (error) {
    console.error('Failed to save quiz:', error);
    alert('Could not save the quiz. Please try again.');
  }
}

export function initCreateQuizPage() {
  const root = document.querySelector('.create-quiz-page');

  if (!root || !quizState) return;

  root.addEventListener('input', (event) => {
    const target = event.target;

    if (target.id === 'create-quiz-title') {
      quizState.title = target.value;
      return;
    }

    if (target.id === 'create-question-text') {
      const index = Number(target.dataset.questionIndex);
      quizState.questions[index].question = target.value;
      return;
    }

    if (target.hasAttribute('data-answer-index')) {
      const questionIndex = Number(target.dataset.questionIndex);
      const answerIndex = Number(target.dataset.answerIndex);

      quizState.questions[questionIndex].answers[answerIndex] = target.value;
    }
  });

  root.addEventListener('change', (event) => {
    const target = event.target;

    if (target.matches('input[type="radio"][name="correct-answer"]')) {
      const index = Number(target.dataset.questionIndex);
      quizState.questions[index].correctAnswer = Number(target.value);
      return;
    }

    if (target.id === 'create-question-image') {
      const index = Number(target.dataset.questionIndex);
      const file = target.files?.[0];

      if (!file) return;

      if (!file.type.startsWith('image/')) {
        alert('Please select an image file.');
        target.value = '';
        return;
      }

      if (file.size > 1024 * 1024) {
        alert('Image size must not exceed 1 MB.');
        target.value = '';
        return;
      }

      const reader = new FileReader();

      reader.onload = () => {
        quizState.questions[index].image = reader.result;
        refreshLayout(root);
      };

      reader.onerror = () => {
        alert('Could not read the selected image.');
      };

      reader.readAsDataURL(file);
    }
  });

  root.addEventListener('click', (event) => {
    const addButton = event.target.closest('.create-quiz-add-question');

    if (addButton) {
      quizState.questions.push(createEmptyQuestion());
      quizState.currentQuestionIndex = quizState.questions.length - 1;
      refreshLayout(root);
      return;
    }

    const questionButton = event.target.closest('.create-quiz-question-item');

    if (questionButton) {
      quizState.currentQuestionIndex = Number(
        questionButton.dataset.questionIndex
      );
      refreshLayout(root);
      return;
    }

    const deleteButton = event.target.closest('.create-quiz-delete-question');

    if (deleteButton && quizState.questions.length > 1) {
      quizState.questions.splice(quizState.currentQuestionIndex, 1);
      quizState.currentQuestionIndex = Math.min(
        quizState.currentQuestionIndex,
        quizState.questions.length - 1
      );
      refreshLayout(root);
      return;
    }

    const removeImageButton = event.target.closest('.create-quiz-remove-image');

    if (removeImageButton) {
      quizState.questions[quizState.currentQuestionIndex].image = null;
      refreshLayout(root);
      return;
    }

    const colorButton = event.target.closest('.create-quiz-color-option');

    if (colorButton) {
      quizState.color = colorButton.dataset.color;
      refreshLayout(root);
      return;
    }

    const saveButton = event.target.closest('.create-quiz-save');

    if (saveButton) {
      saveQuiz(root);
    }
  });
}