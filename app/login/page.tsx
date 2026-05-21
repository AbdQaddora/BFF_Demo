import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import LoginForm from "./login-form";

export default async function LoginPage() {
  const store = await cookies();
  if (store.get("authToken")) redirect("/dashboard");

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 px-6 py-16">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Demo credentials:{" "}
          <code className="rounded bg-zinc-100 px-1 dark:bg-zinc-800">
            student@demo.dev
          </code>{" "}
          /{" "}
          <code className="rounded bg-zinc-100 px-1 dark:bg-zinc-800">
            demo1234
          </code>
        </p>
      </header>
      <LoginForm />
    </main>
  );
}
