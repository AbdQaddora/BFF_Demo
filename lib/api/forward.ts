import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.API_URL;

export async function forwardToBackend(
  request: NextRequest,
  endpoint: string
) {
  if (!API_URL) {
    return NextResponse.json(
      { error: "API_URL is not configured" },
      { status: 500 }
    );
  }
  // GETING THE TOKEN
  const store = await cookies();
  const token = store.get("authToken")?.value;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const url = new URL(request.url);
  const upstreamUrl = `${API_URL}${endpoint}${url.search}`;

  const init: RequestInit = {
    method: request.method,
    headers,
  };

  if (request.method !== "GET" && request.method !== "HEAD") {
    const body = await request.text();
    if (body) init.body = body;
  }

  const upstream = await fetch(upstreamUrl, init);
  const text = await upstream.text();

  // if the accessTOken is expired, send a refresh request to get a new one using the refresh token, then retry the original request
  if (upstream.status === 401) {
    const refreshRes = await fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      headers,
    });
    if (refreshRes.ok) {
      const data = await refreshRes.json();
      if (data.token) {
        // update the authToken cookie
        const store = await cookies();
        store.set("authToken", data.token, { httpOnly: true, path: "/" });
        // retry the original request with the new token
        headers["Authorization"] = `Bearer ${data.token}`;
        const retryRes = await fetch(upstreamUrl, { ...init, headers });
        const retryText = await retryRes.text();
        return new NextResponse(retryText, {
          status: retryRes.status,
          headers: { "Content-Type": retryRes.headers.get("Content-Type") ?? "application/json" },
        });
      }
    } else {
      // if refresh also fails, clear the authToken cookie
      const store = await cookies();
      store.delete("authToken", { path: "/" });
    }
  }

  return new NextResponse(text, {
    status: upstream.status,
    headers: { "Content-Type": upstream.headers.get("Content-Type") ?? "application/json" },
  });
}
