import { env } from "cloudflare:workers";

type UserRow = { id: string; username: string; password: string; theme: string };
type TodoRow = { id: string; text: string; done: number; created_at: string };

const toTodo = (row: TodoRow) => ({
  id: row.id,
  text: row.text,
  done: Boolean(row.done),
  createdAt: row.created_at,
});

export const findUser = (username: string) =>
  env.DB.prepare("SELECT * FROM users WHERE username = ?").bind(username).first<UserRow>();

/** Returns false when the username is already taken. */
export async function createUser(username: string, passwordHash: string) {
  const { meta } = await env.DB.prepare(
    "INSERT INTO users (id, username, password, created_at) VALUES (?, ?, ?, ?) ON CONFLICT(username) DO NOTHING",
  ).bind(crypto.randomUUID(), username, passwordHash, new Date().toISOString()).run();
  return meta.changes > 0;
}

export async function setTheme(userId: string, theme: string) {
  await env.DB.prepare("UPDATE users SET theme = ? WHERE id = ?").bind(theme, userId).run();
}

export async function listTodos(userId: string) {
  const { results } = await env.DB.prepare(
    "SELECT * FROM todos WHERE user_id = ? ORDER BY created_at DESC",
  ).bind(userId).all<TodoRow>();
  return results.map(toTodo);
}

export async function createTodo(userId: string, text: string) {
  const row = await env.DB.prepare(
    "INSERT INTO todos (id, user_id, text, created_at) VALUES (?, ?, ?, ?) RETURNING *",
  ).bind(crypto.randomUUID(), userId, text, new Date().toISOString()).first<TodoRow>();
  return toTodo(row!);
}

export async function setTodoDone(userId: string, id: string, done: boolean) {
  const row = await env.DB.prepare(
    "UPDATE todos SET done = ? WHERE id = ? AND user_id = ? RETURNING *",
  ).bind(done ? 1 : 0, id, userId).first<TodoRow>();
  return row && toTodo(row);
}

export async function deleteTodo(userId: string, id: string) {
  const { meta } = await env.DB.prepare("DELETE FROM todos WHERE id = ? AND user_id = ?").bind(id, userId).run();
  return meta.changes > 0;
}
