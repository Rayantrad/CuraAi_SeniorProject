export const getKey = (userId) => `chatbot_session_${userId}`;

export const loadMessages = (userId) => {
  return JSON.parse(localStorage.getItem(getKey(userId))) || [];
};

export const saveMessages = (userId, messages) => {
  localStorage.setItem(getKey(userId), JSON.stringify(messages));
};