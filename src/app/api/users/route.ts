import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/** Public list of demo users for the login picker (no secrets). */
export async function GET() {
  const users = await prisma.user.findMany({
    orderBy: { name: "asc" },
    select: { email: true, name: true },
  });
  return NextResponse.json({ users });
}