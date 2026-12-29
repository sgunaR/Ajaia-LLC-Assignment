"use client";

import type { JSONContent } from "@tiptap/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { RichTextEditor } from "@/components/RichTextEditor";
import { ShareDialog } from "@/components/ShareDialog";
import { defaultEmptyDoc } from "@/lib/tiptap-import";

type Props = {
  documentId: string;
  initialTitle: string;
  initialContent: JSONContent;
  isOwner: boolean;
  ownerName: string;
};

export function DocumentEditorClient({
  documentId,
  initialTitle,
  initialContent,
  isOwner,
  ownerName,
}: Props) {
  const router = useRouter();
  const [title, setTitle] = useState(initialTitle);
  const [saveState, setSaveState] = useState<"saved" | "saving" | "error">("saved");
  const [shareOpen, setShareOpen] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const contentRef = useRef(JSON.stringify(initialContent));
  const titleRef = useRef(initialTitle);
  const fileRef = useRef<HTMLInputElement>(null);

  const persist = useCallback(async () => {
    setSaveState("saving");
    try {
      const payload: { content: string; title?: string } = {
        content: contentRef.current,
      };
      if (isOwner) {
        payload.title = titleRef.current;
      }
      const res = await fetch(`/api/documents/${documentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("save failed");
      setSaveState("saved");
    } catch {
      setSaveState("error");
    }
  }, [documentId, isOwner]);

  useEffect(() => {
    const timer = setInterval(() => {
      void persist();
    }, 3000);
    return () => clearInterval(timer);
  }, [persist]);

  useEffect(() => {
    const onUnload = () => {
      void persist();
    };
    window.addEventListener("beforeunload", onUnload);
    return () => window.removeEventListener("beforeunload", onUnload);
  }, [persist]);

  function onTitleBlur() {
    titleRef.current = title;
    void persist();
  }

  function onContentUpdate(json: JSONContent) {
    contentRef.current = JSON.stringify(json);
    setSaveState("saving");
  }

  async function handleImport(file: File) {
    setImportError(null);
    const form = new FormData();
    form.append("file", file);
    form.append("documentId", documentId);
    const res = await fetch("/api/documents/import", { method: "POST", body: form });
    const data = await res.json();
    if (!res.ok) {
      setImportError(data.error ?? "Import failed");
      return;
    }
    router.refresh();
  }

  async function deleteDoc() {
    if (!confirm("Delete this document? This cannot be undone.")) return;
    const res = await fetch(`/api/documents/${documentId}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/dashboard");
      router.refresh();
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link href="/dashboard" className="text-sm text-slate-600 hover:text-slate-900">
          ← Back to documents
        </Link>
        <p className="text-xs text-slate-500">
          {isOwner ? "You own this document" : `Shared · Owner ${ownerName}`}
          {" · "}
          {saveState === "saving"
            ? "Saving…"
            : saveState === "error"
              ? "Save failed"
              : "Saved"}
        </p>
      </div>

      <div className="mb-4 flex flex-wrap items-end gap-3">
        <input
          className="min-w-0 flex-1 border-0 bg-transparent text-2xl font-semibold text-slate-900 outline-none focus:ring-0 disabled:opacity-70"
          value={title}
          disabled={!isOwner}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={onTitleBlur}
          aria-label="Document title"
        />
        <div className="flex flex-wrap gap-2">
          {isOwner ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setShareOpen(true);
                }}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium"
              >
                Share
              </button>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium"
              >
                Import into doc
              </button>
              <button
                type="button"
                onClick={() => void deleteDoc()}
                className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-700"
              >
                Delete
              </button>
            </>
          ) : null}
        </div>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept=".txt,.md,.docx"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void handleImport(f);
          e.target.value = "";
        }}
      />

      {importError ? (
        <p className="mb-3 text-sm text-red-600" role="alert">
          {importError}
        </p>
      ) : null}

      <RichTextEditor
        initialContent={initialContent ?? defaultEmptyDoc()}
        onUpdate={onContentUpdate}
        editable
      />

      {isOwner ? (
        <ShareDialog
          documentId={documentId}
          open={shareOpen}
          onClose={() => setShareOpen(false)}
        />
      ) : null}
    </div>
  );
}