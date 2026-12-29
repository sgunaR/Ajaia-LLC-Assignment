import mammoth from "mammoth";
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { JSONContent } from "@tiptap/react";
import {
  assertImportSize,
  assertImportableFilename,
  plainTextToTiptap,
} from "@/lib/tiptap-import";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const formData = await request.formData();
    const file = formData.get("file");
    const mergeDocumentId = formData.get("documentId");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    assertImportableFilename(file.name);
    assertImportSize(file.size);

    const buffer = Buffer.from(await file.arrayBuffer());
    let text = "";

    if (file.name.toLowerCase().endsWith(".docx")) {
      const result = await mammoth.extractRawText({ buffer });
      text = result.value;
    } else {
      text = buffer.toString("utf-8");
    }

    const tiptapJson = plainTextToTiptap(text);
    const content = JSON.stringify(tiptapJson);
    const baseTitle = file.name.replace(/\.(txt|md|docx)$/i, "") || "Imported document";

    if (typeof mergeDocumentId === "string" && mergeDocumentId) {
      const { userCanAccessDocument } = await import("@/lib/document-access");
      const access = await userCanAccessDocument(user.id, mergeDocumentId);
      if (!access) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
      }

      const existing = await prisma.document.findUnique({
        where: { id: mergeDocumentId },
        select: { content: true },
      });
      if (!existing) {
        return NextResponse.json({ error: "Not found" }, { status: 404 });
      }

      let merged = tiptapJson;
      try {
        const prev = JSON.parse(existing.content) as JSONContent;
        if (prev?.type === "doc" && Array.isArray(prev.content)) {
          merged = {
            type: "doc",
            content: [
              ...prev.content,
              { type: "paragraph", content: [] },
              ...(tiptapJson.content ?? []),
            ],
          };
        }
      } catch {
        merged = tiptapJson;
      }

      const document = await prisma.document.update({
        where: { id: mergeDocumentId },
        data: { content: JSON.stringify(merged) },
      });
      return NextResponse.json({ document, mode: "merged" });
    }

    const document = await prisma.document.create({
      data: {
        title: baseTitle,
        content,
        ownerId: user.id,
      },
    });

    return NextResponse.json({ document, mode: "created" }, { status: 201 });
  } catch (e) {
    if (e instanceof Error && e.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (e instanceof Error) {
      return NextResponse.json({ error: e.message }, { status: 400 });
    }
    return NextResponse.json({ error: "Import failed" }, { status: 500 });
  }
}