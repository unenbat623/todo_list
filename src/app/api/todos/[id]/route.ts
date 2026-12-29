import { auth } from "@/lib/auth";
import { deleteTodo, setTodoDone } from "@/lib/db";
import { NextResponse } from "next/server";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { done } = (await req.json().catch(() => null)) ?? {};
  if (typeof done !== "boolean") return NextResponse.json({ error: "done must be true or false" }, { status: 400 });
  const { id: todoId } = await params;

  const updatedTodo = await setTodoDone(session.user.id, todoId, done);

  if (!updatedTodo) {
    return NextResponse.json({ error: "Todo not found" }, { status: 404 });
  }

  const { id, text, done: isDone } = updatedTodo;
  return NextResponse.json({ id, text, done: isDone });
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: todoId } = await params;

  if (!(await deleteTodo(session.user.id, todoId))) {
    return NextResponse.json({ error: "Todo not found" }, { status: 404 });
  }

  return NextResponse.json({ message: "Todo deleted" });
}
