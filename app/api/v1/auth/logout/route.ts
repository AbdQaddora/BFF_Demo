import { NextRequest } from "next/server";
import { forwardToBackend } from "@/lib/api/forward";

export async function POST(request: NextRequest) {
  return forwardToBackend(request, "/auth/logout");
}
