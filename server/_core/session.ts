import { SignJWT, jwtVerify } from "jose";
import { ENV } from "./env";

const COOKIE_NAME = "app_session_id";
const ONE_YEAR_MS = 1000 * 60 * 60 * 24 * 365;

export type SessionPayload = {
  userId: number;
  email: string;
};

const secretKey = new TextEncoder().encode(ENV.jwtSecret);

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ userId: payload.userId, email: payload.email })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("365d")
    .sign(secretKey);
}

export async function verifySessionToken(
  token: string | undefined | null
): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey, {
      algorithms: ["HS256"],
    });
    const userId = payload.userId;
    const email = payload.email;
    if (typeof userId !== "number" || typeof email !== "string") return null;
    return { userId, email };
  } catch {
    return null;
  }
}

export async function createSessionCookieValue(
  payload: SessionPayload
): Promise<string> {
  return createSessionToken(payload);
}

export { COOKIE_NAME, ONE_YEAR_MS };