import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import DashboardClient from "./dashboard-client";

export default async function DashboardPage() {
  const store = await cookies();
  if (!store.get("authToken")) redirect("/login");

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-8 px-6 py-16">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-sm text-zinc-500">
          This page proves three things: (1) the browser can fetch{" "}
          <code>/api/v1/user</code> via the BFF, (2) the access token is
          invisible to JavaScript, (3) <code>document.cookie</code> never shows
          it.
        </p>
      </header>
      <DashboardClient />
    </main>
  );
}
