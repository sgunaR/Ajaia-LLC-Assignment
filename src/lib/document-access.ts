import { prisma } from "./prisma";

export async function userCanAccessDocument(userId: string, documentId: string) {
  const doc = await prisma.document.findFirst({
    where: {
      id: documentId,
      OR: [
        { ownerId: userId },
        { shares: { some: { sharedWithId: userId } } },
      ],
    },
    select: { id: true, ownerId: true },
  });
  return doc;
}

export async function userOwnsDocument(userId: string, documentId: string) {
  const doc = await prisma.document.findFirst({
    where: { id: documentId, ownerId: userId },
    select: { id: true },
  });
  return Boolean(doc);
}