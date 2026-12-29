import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { userOwnsDocument } from "@/lib/document-access";
import { prisma } from "@/lib/prisma";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const user = await requireUser();
    const { id } = await params;

    if (!(await userOwnsDocument(user.id, id))) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const users = await prisma.user.findMany({
      where: { NOT: { id: user.id } },
      orderBy: { name: "asc" },
      select: { id: true, name: true, email: true },
    });

    const shares = await prisma.documentShare.findMany({
      where: { documentId: id },
      include: {
        sharedWith: { select: { id: true, name: true, email: true } },
      },
    });

    return NextResponse.json({ users, shares });
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to load sharing options" }, { status: 500 });
  }
}

export async function POST(request: Request, { params }: Params) {
  try {
    const user = await requireUser();
    const { id } = await params;

    if (!(await userOwnsDocument(user.id, id))) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const body = (await request.json()) as { userId?: string };
    if (!body.userId) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }
    if (body.userId === user.id) {
      return NextResponse.json({ error: "Cannot share with yourself" }, { status: 400 });
    }

    const target = await prisma.user.findUnique({ where: { id: body.userId } });
    if (!target) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const share = await prisma.documentShare.upsert({
      where: {
        documentId_sharedWithId: { documentId: id, sharedWithId: body.userId },
      },
      create: {
        documentId: id,
        sharedWithId: body.userId,
        sharedById: user.id,
      },
      update: {},
      include: {
        sharedWith: { select: { id: true, name: true, email: true } },
      },
    });

    return NextResponse.json({ share }, { status: 201 });
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to share document" }, { status: 500 });
  }
}