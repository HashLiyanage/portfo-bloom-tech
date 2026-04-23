/**
 * Public Auth Utility
 * 
 * This utility helps access authenticated endpoints for public pages
 * without requiring user login. It uses a guest/public account token.
 * 
 * To use this:
 * 1. Create a guest/public user account in your backend (e.g., email: "public@guest.com", password: "public123")
 * 2. Login once to get the token
 * 3. Store the token in an environment variable: VITE_PUBLIC_GUEST_TOKEN
 * 4. Or hardcode it here temporarily (not recommended for production)
 */

// Option 1: Get token from environment variable
const getGuestTokenFromEnv = (): string | null => {
  return import.meta.env.VITE_PUBLIC_GUEST_TOKEN || null;
};

// Option 2: Hardcoded token (replace with your actual guest token)
// Get this by logging in with a guest account once and copying the token
const HARDCODED_GUEST_TOKEN = ""; // Replace with your guest account token

// Option 3: Try to get from localStorage (if user is already logged in)
const getTokenFromStorage = (): string | null => {
  try {
    const AUTH_LOCAL_STORAGE_KEY = "m2m-forklift-fleet-auth";
    const authData = localStorage.getItem(AUTH_LOCAL_STORAGE_KEY);
    if (authData) {
      const parsed = JSON.parse(authData);
      return parsed?.token || null;
    }
  } catch {
    // Ignore errors
  }
  return null;
};

/**
 * Gets a token for public API calls
 * Priority:
 * 1. User's existing token (if logged in)
 * 2. Environment variable token
 * 3. Hardcoded token
 * 
 * @returns Token string or empty string if none available
 */
export const getPublicToken = (): string => {
  // First, try to get from localStorage (user might be logged in)
  const storageToken = getTokenFromStorage();
  if (storageToken) {
    return storageToken;
  }

  // Then try environment variable
  const envToken = getGuestTokenFromEnv();
  if (envToken) {
    return envToken;
  }

  // Finally, use hardcoded token
  if (HARDCODED_GUEST_TOKEN) {
    return HARDCODED_GUEST_TOKEN;
  }

  // If none available, return empty (will cause 401, but that's expected)
  console.warn(
    "No public token available. Please set VITE_PUBLIC_GUEST_TOKEN in .env file or hardcode HARDCODED_GUEST_TOKEN"
  );
  return "";
};

/**
 * Auto-login with guest account to get token
 * Call this once to initialize the guest token
 */
export const initializeGuestToken = async (): Promise<string | null> => {
  const guestEmail = import.meta.env.VITE_PUBLIC_GUEST_EMAIL || "public@guest.com";
  const guestPassword = import.meta.env.VITE_PUBLIC_GUEST_PASSWORD || "public123";

  try {
    const { apiLogin } = await import("@services");
    const response = await apiLogin({
      email: guestEmail,
      password: guestPassword,
    });

    if (response.success && response.token) {
      // Store in localStorage for future use
      localStorage.setItem("public_guest_token", response.token);
      return response.token;
    }
    return null;
  } catch (error) {
    console.error("Failed to initialize guest token:", error);
    return null;
  }
};

/**
 * Gets or initializes guest token
 */
export const getOrInitializeGuestToken = async (): Promise<string> => {
  // Check if we already have a stored guest token
  const storedToken = localStorage.getItem("public_guest_token");
  if (storedToken) {
    return storedToken;
  }

  // Try to initialize
  const newToken = await initializeGuestToken();
  if (newToken) {
    return newToken;
  }

  // Fallback to other methods
  return getPublicToken();
};

