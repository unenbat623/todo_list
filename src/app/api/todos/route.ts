import { auth } from "@/lib/auth";
import { createTodo, listTodos } from "@/lib/db";
import { NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({ text: z.string().trim().min(1).max(500) });

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json(await listTodos(session.user.id));
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Text of 1 to 500 characters is required" }, { status: 400 });
  }

  return NextResponse.json(await createTodo(session.user.id, parsed.data.text), { status: 201 });
}
