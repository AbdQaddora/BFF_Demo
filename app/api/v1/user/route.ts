import { NextRequest } from "next/server";
import { forwardToBackend } from "@/lib/api/forward";

export async function GET(request: NextRequest) {
  return forwardToBackend(request, "/user");
}
