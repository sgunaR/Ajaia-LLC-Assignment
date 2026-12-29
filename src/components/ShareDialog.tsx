"use client";

import { useCallback, useEffect, useState } from "react";

type ShareUser = { id: string; name: string; email: string };

type Props = {
  documentId: string;
  open: boolean;
  onClose: () => void;
};

export function ShareDialog({ documentId, open, onClose }: Props) {
  const [users, setUsers] = useState<ShareUser[]>([]);
  const [shares, setShares] = useState<{ sharedWith: ShareUser }[]>([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch(`/api/documents/${documentId}/share`);
    if (!res.ok) return;
    const data = await res.json();
    setUsers(data.users);
    setShares(data.shares);
  }, [documentId]);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    fetch(`/api/documents/${documentId}/share`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        setUsers(data.users);
        setShares(data.shares);
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, [open, documentId]);

  if (!open) return null;

  const sharedIds = new Set(shares.map((s) => s.sharedWith.id));
  const available = users.filter((u) => !sharedIds.has(u.id));

  async function handleShare() {
    if (!selectedUserId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/documents/${documentId}/share`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: selectedUserId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not share");
        return;
      }
      setSelectedUserId("");
      await load();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 id="share-title" className="text-lg font-semibold text-slate-900">
              Share document
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Grant another demo user view and edit access.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="space-y-3">
          <label className="block text-sm font-medium text-slate-700">
            Add people
            <select
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
            >
              <option value="">Select a user…</option>
              {available.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.email})
                </option>
              ))}
            </select>
          </label>

          {error ? (
            <p className="text-sm text-red-600" role="alert">
              {error}
            </p>
          ) : null}

          <button
            type="button"
            disabled={!selectedUserId || loading}
            onClick={() => void handleShare()}
            className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
          >
            {loading ? "Sharing…" : "Share access"}
          </button>
        </div>

        <div className="mt-6">
          <h3 className="text-sm font-medium text-slate-700">People with access</h3>
          {shares.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">Not shared yet.</p>
          ) : (
            <ul className="mt-2 space-y-2">
              {shares.map((s) => (
                <li
                  key={s.sharedWith.id}
                  className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-800"
                >
                  {s.sharedWith.name}{" "}
                  <span className="text-slate-500">({s.sharedWith.email})</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}