import { createUser } from "@/lib/db";
import { isLimited } from "@/lib/limit";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  username: z.string().trim().min(1).max(50),
  password: z.string().min(6).max(72), // bcrypt ignores anything longer
});

/** `error` is a key of the "errors" section in src/locales. */
const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(req: Request) {
  try {
    if (await isLimited("register", req.headers)) return fail("tooMany", 429);
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return fail(parsed.error.issues[0].path[0] === "username" ? "username" : "password", 400);

    const { username, password } = parsed.data;
    if (!(await createUser(username, await bcrypt.hash(password, 10)))) return fail("taken", 400);
    return NextResponse.json({ message: "User registered successfully" }, { status: 201 });
  } catch (error) {
    console.error("Registration error detail:", error);
    return fail("generic", 500);
  }
}
