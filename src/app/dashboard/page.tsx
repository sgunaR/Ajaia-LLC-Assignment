import { redirect } from "next/navigation";
import { DocumentDashboard } from "@/components/DocumentDashboard";
import { getCurrentUser } from "@/lib/auth";
import { formatDateTimeUtc } from "@/lib/format-datetime";
import { prisma } from "@/lib/prisma";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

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

  return (
    <main className="min-h-screen bg-slate-50">
      <DocumentDashboard
        owned={owned.map(serializeDoc)}
        shared={shared.map(serializeDoc)}
        userName={user.name}
      />
    </main>
  );
}

function serializeDoc<T extends { updatedAt: Date; createdAt: Date }>(doc: T) {
  return {
    ...doc,
    updatedAt: doc.updatedAt.toISOString(),
    createdAt: doc.createdAt.toISOString(),
    updatedAtLabel: formatDateTimeUtc(doc.updatedAt),
  };
}