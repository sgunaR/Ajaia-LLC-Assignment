import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { defaultEmptyDoc } from "@/lib/tiptap-import";

export async function GET() {
  try {
    const user = await requireUser();

    const owned = await prisma.document.findMany({
      where: { ownerId: user.id },
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        title: true,
        updatedAt: true,
        createdAt: true,
        owner: { select: { name: true, email: true } },
      },
    });

    const shared = await prisma.document.findMany({
      where: {
        shares: { some: { sharedWithId: user.id } },
        NOT: { ownerId: user.id },
      },
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        title: true,
        updatedAt: true,
        createdAt: true,
        owner: { select: { name: true, email: true } },
      },
    });

    return NextResponse.json({ owned, shared });
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to load documents" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = (await request.json().catch(() => ({}))) as {
      title?: string;
      content?: string;
    };

    const doc = await prisma.document.create({
      data: {
        title: body.title?.trim() || "Untitled document",
        content: body.content ?? JSON.stringify(defaultEmptyDoc()),
        ownerId: user.id,
      },
    });

    return NextResponse.json({ document: doc }, { status: 201 });
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to create document" }, { status: 500 });
  }
}