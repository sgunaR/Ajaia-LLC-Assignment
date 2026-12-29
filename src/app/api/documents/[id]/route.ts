import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { userCanAccessDocument, userOwnsDocument } from "@/lib/document-access";
import { prisma } from "@/lib/prisma";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const user = await requireUser();
    const { id } = await params;

    const access = await userCanAccessDocument(user.id, id);
    if (!access) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const document = await prisma.document.findUnique({
      where: { id },
      include: {
        owner: { select: { id: true, name: true, email: true } },
        shares: {
          include: {
            sharedWith: { select: { id: true, name: true, email: true } },
          },
        },
      },
    });

    if (!document) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const isOwner = document.ownerId === user.id;

    return NextResponse.json({
      document,
      access: { isOwner, canEdit: true },
    });
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to load document" }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    const user = await requireUser();
    const { id } = await params;

    const access = await userCanAccessDocument(user.id, id);
    if (!access) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const body = (await request.json()) as {
      title?: string;
      content?: string;
    };

    const isOwner = await userOwnsDocument(user.id, id);

    if (body.title !== undefined && !isOwner) {
      const existing = await prisma.document.findUnique({
        where: { id },
        select: { title: true },
      });
      const nextTitle = body.title.trim() || "Untitled document";
      if (existing && nextTitle !== existing.title) {
        return NextResponse.json(
          { error: "Only the owner can rename this document" },
          { status: 403 },
        );
      }
    }

    const document = await prisma.document.update({
      where: { id },
      data: {
        ...(body.title !== undefined && isOwner
          ? { title: body.title.trim() || "Untitled document" }
          : {}),
        ...(body.content !== undefined ? { content: body.content } : {}),
      },
    });

    return NextResponse.json({ document });
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to update document" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const user = await requireUser();
    const { id } = await params;

    if (!(await userOwnsDocument(user.id, id))) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    await prisma.document.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ error: "Failed to delete document" }, { status: 500 });
  }
}