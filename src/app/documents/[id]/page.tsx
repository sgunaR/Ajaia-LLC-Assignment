import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { userCanAccessDocument } from "@/lib/document-access";
import { prisma } from "@/lib/prisma";
import { defaultEmptyDoc, parseStoredContent } from "@/lib/tiptap-import";
import { DocumentEditorClient } from "./DocumentEditorClient";

type Props = { params: Promise<{ id: string }> };

export default async function DocumentPage({ params }: Props) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { id } = await params;
  const access = await userCanAccessDocument(user.id, id);
  if (!access) notFound();

  const document = await prisma.document.findUnique({
    where: { id },
    include: { owner: { select: { name: true } } },
  });
  if (!document) notFound();

  const content = parseStoredContent(document.content) ?? defaultEmptyDoc();
  const isOwner = document.ownerId === user.id;

  return (
    <main className="min-h-screen bg-slate-50">
      <DocumentEditorClient
        key={`${document.id}-${document.updatedAt.getTime()}`}
        documentId={document.id}
        initialTitle={document.title}
        initialContent={content}
        isOwner={isOwner}
        ownerName={document.owner.name}
      />
    </main>
  );
}