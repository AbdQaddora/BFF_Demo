"use server";

import { z } from "zod";
import {
  setAuthCookies,
  setUserRoleCookie,
  USER_TYPE,
  UserType,
} from "@/lib/auth/cookies";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  rememberMe: z.boolean().optional().default(false),
});

export type LoginInput = z.infer<typeof loginSchema>;

export type LoginResult =
  | { ok: true; user: { id: string; email: string; userType: UserType | string } }
  | { ok: false; error: string };

export async function loginAction(input: LoginInput): Promise<LoginResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid input" };
  }

  const { email, password, rememberMe } = parsed.data;

  const res = await fetch(`${process.env.API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
    cache: "no-store",
  });

  if (!res.ok) {
    return { ok: false, error: `Login failed (${res.status})` };
  }

  const data = (await res.json()) as {
    token: string;
    refresh_token?: string;
    User: { id: string; email: string; userType: string };
  };

  await setAuthCookies(data.token, data.refresh_token, rememberMe);

  if ((USER_TYPE as string[]).includes(data.User.userType)) {
    await setUserRoleCookie(data.User.userType as UserType);
  }

  return { ok: true, user: data.User };
}
