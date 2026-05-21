import Link from "next/link";
import { cookies } from "next/headers";

export default async function Home() {
  const store = await cookies();
  const isAuthed = !!store.get("authToken");

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-8 px-6 py-16">
      <header className="flex flex-col gap-2">
        <p className="text-xs uppercase tracking-widest text-zinc-500">
          Backend for Frontend demo
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">
          httpOnly tokens, no CORS, no race conditions
        </h1>
        <p className="max-w-prose text-zinc-600 dark:text-zinc-400">
          The browser only talks to same-origin{" "}
          <code className="rounded bg-zinc-100 px-1 py-0.5 text-sm dark:bg-zinc-800">
            /api/v1/*
          </code>
          . The Next.js server holds the access token in an httpOnly cookie and
          attaches{" "}
          <code className="rounded bg-zinc-100 px-1 py-0.5 text-sm dark:bg-zinc-800">
            Authorization: Bearer …
          </code>{" "}
          before forwarding to the upstream API.
        </p>
      </header>

      <section className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
        <p className="text-sm text-zinc-500">Current session</p>
        <p className="mt-1 font-mono text-sm">
          authToken cookie present (server-side check):{" "}
          <span className={isAuthed ? "text-green-600" : "text-red-600"}>
            {isAuthed ? "yes" : "no"}
          </span>
        </p>
      </section>

      <nav className="flex gap-3">
        <Link
          href="/login"
          className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
        >
          Go to login
        </Link>
        <Link
          href="/dashboard"
          className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
        >
          Open dashboard
        </Link>
      </nav>

      <section className="text-sm text-zinc-500">
        <p>
          See <code>BFF_AUTH_REPORT.md</code> for the full write-up of the
          pattern shown here.
        </p>
      </section>
    </main>
  );
}
