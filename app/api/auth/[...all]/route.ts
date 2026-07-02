import { toNextJsHandler } from "better-auth/next-js";
import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";

const handlers = toNextJsHandler(auth);

export const GET = handlers.GET;

// Staff accounts are provisioned by an Admin via /admin/users only — there is
// no public sign-up flow, so block Better Auth's sign-up endpoint directly.
export async function POST(request: NextRequest) {
  if (request.nextUrl.pathname.endsWith("/sign-up/email")) {
    return new Response("Not Found", { status: 404 });
  }
  return handlers.POST(request);
}
