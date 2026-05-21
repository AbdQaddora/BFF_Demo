import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import {
  setUserRoleCookie,
  USER_TYPE,
  UserType,
} from "@/lib/auth/cookies";

const API_URL = process.env.API_URL;

export async function PATCH(request: NextRequest) {
  if (!API_URL) {
    return NextResponse.json(
      { error: "API_URL is not configured" },
      { status: 500 }
    );
  }

  const store = await cookies();
  const token = store.get("authToken")?.value;

  const body = await request.text();

  const upstream = await fetch(`${API_URL}/user/type`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body,
  });

  const text = await upstream.text();

  if (upstream.ok) {
    try {
      const data = JSON.parse(text) as { userType?: string };
      if (data.userType && (USER_TYPE as string[]).includes(data.userType)) {
        await setUserRoleCookie(data.userType as UserType);
      }
    } catch {
      // upstream did not return JSON; skip cookie sync
    }
  }

  return new NextResponse(text, {
    status: upstream.status,
    headers: { "Content-Type": "application/json" },
  });
}
