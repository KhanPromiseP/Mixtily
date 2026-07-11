import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User } from "@prisma/client";
import { parse as parseCookieHeader } from "cookie";
import { verifySessionToken } from "./session";
import { getUserById } from "../db";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
};

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let user: User | null = null;

  try {
    const cookies = parseCookieHeader(opts.req.headers.cookie ?? "");
    let token = cookies["app_session_id"];

    // Fallback to Authorization Bearer token (used when cookies are blocked).
    if (!token && typeof opts.req.headers.authorization === "string") {
      const auth = opts.req.headers.authorization;
      if (auth.startsWith("Bearer ")) {
        token = auth.slice(7);
      }
    }

    const session = await verifySessionToken(token);
    if (session) {
      user = (await getUserById(session.userId)) ?? null;
    }
  } catch {
    user = null;
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
  };
}