"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

export type DocumentListItem = {
  id: string;
  title: string;
  updatedAt: string;
  updatedAtLabel: string;
  createdAt: string;
  owner: { name: string; email: string };
};

type Props = {
  owned: DocumentListItem[];
  shared: DocumentListItem[];
  userName: string;
};

export function DocumentDashboard({ owned, shared, userName }: Props) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function createDocument() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/documents", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not create document");
        return;
      }
      router.push(`/documents/${data.document.id}`);
    } finally {
      setBusy(false);
    }
  }

  async function handleImport(file: File) {
    setBusy(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/documents/import", {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Import failed");
        return;
      }
      router.push(`/documents/${data.document.id}`);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-indigo-600">Ajaia Docs</p>
          <h1 className="text-2xl font-semibold text-slate-900">
            Hello, {userName}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => void logout()}
          className="text-sm text-slate-600 hover:text-slate-900"
        >
          Sign out
        </button>
      </header>

      <div className="mb-8 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={busy}
          onClick={() => void createDocument()}
          className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60"
        >
          New document
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => fileInputRef.current?.click()}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 disabled:opacity-60"
        >
          Import file…
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".txt,.md,.docx"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleImport(file);
            e.target.value = "";
          }}
        />
      </div>

      <p className="mb-6 text-sm text-slate-600">
        Import supports <strong>.txt</strong>, <strong>.md</strong>, and{" "}
        <strong>.docx</strong> (text extraction). Max 2&nbsp;MB per file.
      </p>

      {error ? (
        <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : null}

      <section className="mb-10">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
          My documents
        </h2>
        <DocumentTable documents={owned} badge="Owner" badgeClass="bg-emerald-50 text-emerald-800" />
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
          Shared with me
        </h2>
        <DocumentTable
          documents={shared}
          badge="Shared"
          badgeClass="bg-sky-50 text-sky-800"
          showOwner
          emptyMessage="No shared documents yet. Ask an owner to share from the editor."
        />
      </section>
    </div>
  );
}

function DocumentTable({
  documents,
  badge,
  badgeClass,
  showOwner,
  emptyMessage = "No documents yet.",
}: {
  documents: DocumentListItem[];
  badge: string;
  badgeClass: string;
  showOwner?: boolean;
  emptyMessage?: string;
}) {
  if (documents.length === 0) {
    return <p className="text-sm text-slate-500">{emptyMessage}</p>;
  }

  return (
    <ul className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
      {documents.map((doc) => (
        <li key={doc.id}>
          <Link
            href={`/documents/${doc.id}`}
            className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 hover:bg-slate-50"
          >
            <div>
              <p className="font-medium text-slate-900">{doc.title}</p>
              <p className="text-xs text-slate-500">
                Updated {doc.updatedAtLabel}
                {showOwner ? ` · Owner ${doc.owner.name}` : ""}
              </p>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${badgeClass}`}
            >
              {badge}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}