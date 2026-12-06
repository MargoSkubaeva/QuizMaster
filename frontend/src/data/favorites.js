const FAVORITES_KEY = 'quizmaster_favorites';

export function getFavoriteIds() {
  const saved = localStorage.getItem(FAVORITES_KEY);

  if (!saved) {
    return [];
  }

  try {
    return JSON.parse(saved);
  } catch {
    return [];
  }
}

export function isFavoriteQuiz(quizId) {
  return getFavoriteIds().includes(String(quizId));
}

export function toggleFavoriteQuiz(quizId) {
  const id = String(quizId);
  const current = getFavoriteIds();
  const exists = current.includes(id);

  const updated = exists
    ? current.filter((item) => item !== id)
    : [...current, id];

  localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
  return !exists;
}