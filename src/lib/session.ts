import type { SessionOptions } from "iron-session";

export interface SessionData {
  userId: string;
}

export const defaultSession = {
  userId: "",
};

export function getSessionOptions(): SessionOptions {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET must be at least 32 characters");
  }
  return {
    password: secret,
    cookieName: "ajaia_docs_session",
    cookieOptions: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 14,
    },
  };
}