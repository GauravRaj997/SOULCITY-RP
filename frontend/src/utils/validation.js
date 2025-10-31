export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const validatePassword = (password) => {
  return password && password.length >= 6;
};

export const validateUsername = (username) => {
  return username && username.length >= 3 && /^[a-zA-Z0-9_]+$/.test(username);
};

export const validateForm = (formData, requiredFields) => {
  const errors = {};

  requiredFields.forEach(field => {
    if (!formData[field] || formData[field].trim() === '') {
      errors[field] = `${field} is required`;
    }
  });

  return errors;
};

export const validateYoutubeUrl = (url) => {
  if (!url) return true;
  const youtubeRegex = /^(https?:\/\/)?(www\.)?youtube\.com\/watch\?v=|youtu\.be\//;
  return youtubeRegex.test(url);
};
