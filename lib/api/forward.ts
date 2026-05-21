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
    // TODOL: implement token refresh logic here
  }

  return new NextResponse(text, {
    status: upstream.status,
    headers: { "Content-Type": upstream.headers.get("Content-Type") ?? "application/json" },
  });
}
