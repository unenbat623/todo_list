import { createUser } from "@/lib/db";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { username, password } = await req.json();

    if (!username || typeof password !== "string" || typeof username !== "string" || password.length < 6) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    if (!(await createUser(username, hashedPassword))) {
      return NextResponse.json({ error: "User already exists" }, { status: 400 });
    }

    return NextResponse.json({ message: "User registered successfully" }, { status: 201 });
  } catch (error: any) {
    console.error("Registration error detail:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
