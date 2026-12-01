const STORAGE_KEY = 'quizmaster-user-profile';

const defaultProfile = {
  name: 'Victoria',
  email: 'victoria2467@gmail.com',
  avatar: null,
};

// Get the current user profile
export function getUserProfile() {
  try {
    const savedProfile = localStorage.getItem(STORAGE_KEY);

    if (savedProfile) {
      return {
        ...defaultProfile,
        ...JSON.parse(savedProfile),
      };
    }
  } catch (error) {
    console.error('Failed to load user profile:', error);
  }

  return { ...defaultProfile };
}

// Save the user profile
export function saveUserProfile(profile) {
  const updatedProfile = {
    name: profile.name,
    email: profile.email,
    avatar: profile.avatar,
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedProfile));

  return updatedProfile;
}

// Get the user's initial
export function getUserInitial(name) {
  return name?.trim().charAt(0).toUpperCase() || 'U';
}
