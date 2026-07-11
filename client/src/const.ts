import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";

export { COOKIE_NAME, ONE_YEAR_MS };

// Base URL for Google OAuth login (server-handled flow).
export const GOOGLE_AUTH_URL = "/api/auth/google";

// Trigger the Google OAuth flow, returning to the given in-app path afterwards.
export const startGoogleLogin = (redirectTo = "/dashboard") => {
  const params = new URLSearchParams({ state: redirectTo });
  window.location.href = `${GOOGLE_AUTH_URL}?${params.toString()}`;
};