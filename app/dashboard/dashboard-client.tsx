"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api/client";
import { logoutAction } from "@/app/_actions/auth/logout";

type UserData = {
  id: string;
  email: string;
  userType: string;
  name: string;
};

export default function DashboardClient() {
  const router = useRouter();
  const [user, setUser] = useState<UserData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cookieSnapshot, setCookieSnapshot] = useState<string>("");
  const [storageSnapshot, setStorageSnapshot] = useState<string>("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get<{ data: UserData }>("/user");
        setUser(res.data.data);
      } catch (e) {
        const status =
          (e as { response?: { status?: number } }).response?.status ?? "?";
        setError(`GET /api/v1/user failed (${status})`);
      }
    })();
  }, []);

  function inspectClientStorage() {
    setCookieSnapshot(document.cookie || "(empty)");
    const keys = Object.keys(localStorage);
    setStorageSnapshot(
      keys.length ? keys.map((k) => `${k}=${localStorage.getItem(k)}`).join("\n") : "(empty)"
    );
  }

  async function changeRole(next: "student" | "teacher" | "training_center") {
    setBusy(true);
    setError(null);
    try {
      await api.patch("/user/type", { userType: next });
      const res = await api.get<{ data: UserData }>("/user");
      setUser(res.data.data);
    } catch (e) {
      const status =
        (e as { response?: { status?: number } }).response?.status ?? "?";
      setError(`PATCH /api/v1/user/type failed (${status})`);
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    setBusy(true);
    try {
      await api.post("/auth/logout");
    } catch {
      // ignore upstream errors; we still clear cookies locally
    }
    await logoutAction();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-8">
      <section className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
        <h2 className="text-sm font-medium text-zinc-500">
          GET /api/v1/user (proxied to backend by Next.js)
        </h2>
        {error && (
          <p className="mt-2 text-sm text-red-600">{error}</p>
        )}
        {user ? (
          <pre className="mt-2 overflow-x-auto rounded bg-zinc-50 p-3 text-xs dark:bg-zinc-900">
{JSON.stringify(user, null, 2)}
          </pre>
        ) : (
          !error && <p className="mt-2 text-sm text-zinc-500">Loading…</p>
        )}
      </section>

      <section className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
        <h2 className="text-sm font-medium text-zinc-500">
          Change role (PATCH /api/v1/user/type — syncs userRole cookie server-side)
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {(["student", "teacher", "training_center"] as const).map((r) => (
            <button
              key={r}
              onClick={() => changeRole(r)}
              disabled={busy}
              className="rounded-md border border-zinc-300 px-3 py-1 text-sm hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:hover:bg-zinc-900"
            >
              {r}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
        <h2 className="text-sm font-medium text-zinc-500">
          What can JavaScript see?
        </h2>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Click below to dump <code>document.cookie</code> and{" "}
          <code>localStorage</code>. The access token won&apos;t appear in
          either — it&apos;s httpOnly.
        </p>
        <button
          onClick={inspectClientStorage}
          className="mt-3 rounded-md bg-black px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
        >
          Inspect client-side storage
        </button>
        {(cookieSnapshot || storageSnapshot) && (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-wide text-zinc-500">
                document.cookie
              </p>
              <pre className="mt-1 overflow-x-auto rounded bg-zinc-50 p-3 text-xs dark:bg-zinc-900">
{cookieSnapshot}
              </pre>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-zinc-500">
                localStorage
              </p>
              <pre className="mt-1 overflow-x-auto rounded bg-zinc-50 p-3 text-xs dark:bg-zinc-900">
{storageSnapshot}
              </pre>
            </div>
          </div>
        )}
      </section>

      <button
        onClick={signOut}
        disabled={busy}
        className="self-start rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50 dark:border-red-800 dark:text-red-300 dark:hover:bg-red-950"
      >
        Sign out
      </button>
    </div>
  );
}
