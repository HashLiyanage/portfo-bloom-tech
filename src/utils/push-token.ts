const WEB_PUSH_TOKEN_KEY = "haulage-web-fcm-token";

export const getStoredWebPushToken = () => {
  try {
    const token = localStorage.getItem(WEB_PUSH_TOKEN_KEY);
    return token ? token.trim() : "";
  } catch {
    return "";
  }
};

export const setStoredWebPushToken = (token: string) => {
  try {
    const sanitized = token.trim();
    if (!sanitized) {
      localStorage.removeItem(WEB_PUSH_TOKEN_KEY);
      return;
    }

    localStorage.setItem(WEB_PUSH_TOKEN_KEY, sanitized);
  } catch {
    // Ignore storage failures.
  }
};
