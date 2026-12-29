"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type DemoUser = { email: string; name: string };

export default function LoginPage() {
  const router = useRouter();
  const [users, setUsers] = useState<DemoUser[]>([]);
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    void fetch("/api/users")
      .then((r) => r.json())
      .then((d) => setUsers(d.users ?? []))
      .catch(() => setUsers([]));
  }, []);

  async function signIn(selectedEmail: string) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: selectedEmail }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Sign-in failed");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-b from-slate-50 to-indigo-50 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-lg">
        <p className="text-sm font-medium text-indigo-600">Ajaia Docs</p>
        <h1 className="mt-1 text-2xl font-semibold text-slate-900">Sign in</h1>
        <p className="mt-2 text-sm text-slate-600">
          Demo accounts — pick a user to explore document ownership and sharing.
        </p>

        <ul className="mt-6 space-y-2">
          {users.map((u) => (
            <li key={u.email}>
              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  setEmail(u.email);
                  void signIn(u.email);
                }}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-left transition hover:border-indigo-300 hover:bg-indigo-50/50 disabled:opacity-60"
              >
                <span className="block font-medium text-slate-900">{u.name}</span>
                <span className="text-sm text-slate-500">{u.email}</span>
              </button>
            </li>
          ))}
        </ul>

        {users.length === 0 ? (
          <p className="mt-4 text-sm text-amber-700">
            No users found. Run <code className="rounded bg-slate-100 px-1">npm run db:seed</code>{" "}
            after migrations.
          </p>
        ) : null}

        <form
          className="mt-6 border-t border-slate-100 pt-6"
          onSubmit={(e) => {
            e.preventDefault();
            if (email) void signIn(email);
          }}
        >
          <label className="block text-sm font-medium text-slate-700">
            Or enter email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alice@ajaia.demo"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
          <button
            type="submit"
            disabled={loading || !email}
            className="mt-3 w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
          >
            Continue
          </button>
        </form>

        {error ? (
          <p className="mt-4 text-sm text-red-600" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </main>
  );
}