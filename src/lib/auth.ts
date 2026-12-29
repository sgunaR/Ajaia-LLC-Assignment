import { cookies } from "next/headers";
import { getIronSession } from "iron-session";
import { prisma } from "./prisma";
import {
  defaultSession,
  getSessionOptions,
  type SessionData,
} from "./session";

export async function getSession() {
  const cookieStore = await cookies();
  return getIronSession<SessionData>(cookieStore, getSessionOptions());
}

export async function getCurrentUser() {
  const session = await getSession();
  if (!session.userId) return null;
  return prisma.user.findUnique({ where: { id: session.userId } });
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  return user;
}

export async function clearSession() {
  const session = await getSession();
  session.userId = defaultSession.userId;
  await session.destroy();
}