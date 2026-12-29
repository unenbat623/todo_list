import { handlers } from "@/lib/auth";
import { isLimited } from "@/lib/limit";
import { NextResponse, type NextRequest } from "next/server";

export const { GET } = handlers;

export async function POST(req: NextRequest) {
  const { pathname, origin } = req.nextUrl;
  if (pathname.endsWith("/callback/credentials") && (await isLimited("sign-in", req.headers))) {
    // The Auth.js client reads the error from this address.
    return NextResponse.json({ url: `${origin}/login?error=tooMany` }, { status: 429 });
  }
  return handlers.POST(req);
}
