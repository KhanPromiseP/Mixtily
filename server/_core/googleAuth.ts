import type { Express, Request, Response } from "express";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./cookies";
import { createSessionToken } from "./session";
import { ENV } from "./env";
import {
  createEmailUser,
  createGoogleUser,
  getUserByEmail,
  getUserByGoogleId,
  linkGoogleAccount,
  markSignedIn,
} from "../db";

const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GOOGLE_USERINFO_URL = "https://www.googleapis.com/oauth2/v3/userinfo";

function getRedirectUri(req: Request): string {
  const origin = ENV.clientOrigin || `${req.protocol}://${req.get("host")}`;
  return `${origin}/api/auth/google/callback`;
}

export function registerGoogleAuthRoutes(app: Express) {
  // Step 1: Redirect user to Google consent screen.
  app.get("/api/auth/google", (req: Request, res: Response) => {
    if (!ENV.googleClientId) {
      res.status(500).json({ error: "Google OAuth is not configured" });
      return;
    }

    const redirectUri = getRedirectUri(req);
    const state = req.query.state?.toString() || "/dashboard";

    const params = new URLSearchParams({
      client_id: ENV.googleClientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "openid email profile",
      access_type: "offline",
      prompt: "consent",
      state,
    });

    res.redirect(`${GOOGLE_AUTH_URL}?${params.toString()}`);
  });

  // Step 2: Handle callback from Google.
  app.get("/api/auth/google/callback", async (req: Request, res: Response) => {
    const code = req.query.code?.toString();
    const state = req.query.state?.toString() || "/dashboard";
    const error = req.query.error?.toString();

    if (error || !code) {
      res.redirect(`/login?error=google_auth_failed`);
      return;
    }

    try {
      const redirectUri = getRedirectUri(req);

      // Exchange code for tokens
      const tokenResp = await fetch(GOOGLE_TOKEN_URL, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          code,
          client_id: ENV.googleClientId,
          client_secret: ENV.googleClientSecret,
          redirect_uri: redirectUri,
          grant_type: "authorization_code",
        }),
      });

      if (!tokenResp.ok) {
        throw new Error("Failed to exchange Google code for token");
      }

      const tokens = (await tokenResp.json()) as { access_token?: string };
      if (!tokens.access_token) {
        throw new Error("No access token from Google");
      }

      // Fetch user info
      const userInfoResp = await fetch(GOOGLE_USERINFO_URL, {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      });
      if (!userInfoResp.ok) {
        throw new Error("Failed to fetch Google user info");
      }

      const profile = (await userInfoResp.json()) as {
        sub: string;
        email: string;
        name?: string;
        picture?: string;
      };

      if (!profile.email) {
        res.redirect(`/login?error=google_no_email`);
        return;
      }

      // Find or create user
      let user =
        (await getUserByGoogleId(profile.sub)) ??
        (await getUserByEmail(profile.email));

      if (!user) {
        user = await createGoogleUser({
          email: profile.email,
          googleId: profile.sub,
          name: profile.name,
          avatarUrl: profile.picture,
        });
      } else {
        // Existing user (email match) — link google id if missing
        if (!user.googleId) {
          await linkGoogleAccount(user.id, {
            googleId: profile.sub,
            avatarUrl: profile.picture,
          });
        }
        await markSignedIn(user.id);
        user = (await getUserByEmail(profile.email)) ?? user;
      }

      const token = await createSessionToken({
        userId: user.id,
        email: user.email,
      });
      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, token, {
        ...cookieOptions,
        maxAge: 1000 * 60 * 60 * 24 * 365,
      });

      res.redirect(state.startsWith("/") ? state : "/dashboard");
    } catch (err) {
      console.error("[Google Auth] Callback failed:", err);
      res.redirect(`/login?error=google_auth_failed`);
    }
  });
}