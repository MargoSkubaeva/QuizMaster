const STORAGE_KEY = 'quizmaster-my-quizzes';

const defaultMyQuizzes = Array.from({ length: 12 }, (_, index) => ({
  id: `my-quiz-${index + 1}`,
  title: 'General Science',
  category: 'Themes',
  users: 485,
  rating: 4,
}));

export function getMyQuizzes() {
  try {
    const savedQuizzes = localStorage.getItem(STORAGE_KEY);

    if (!savedQuizzes) {
      return defaultMyQuizzes.map((quiz) => ({ ...quiz }));
    }

    const quizzes = JSON.parse(savedQuizzes);

    return Array.isArray(quizzes)
      ? quizzes
      : defaultMyQuizzes.map((quiz) => ({ ...quiz }));
  } catch {
    return defaultMyQuizzes.map((quiz) => ({ ...quiz }));
  }
}

export function saveMyQuizzes(quizzes) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(quizzes));
}

export function deleteMyQuiz(quizId) {
  const quizzes = getMyQuizzes();

  const updatedQuizzes = quizzes.filter(
    (quiz) => String(quiz.id) !== String(quizId)
  );

  saveMyQuizzes(updatedQuizzes);

  return updatedQuizzes;
}

export function getMyQuizById(quizId) {
  return getMyQuizzes().find((quiz) => String(quiz.id) === String(quizId));
}
