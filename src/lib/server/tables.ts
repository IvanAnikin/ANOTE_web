import { TableClient } from "@azure/data-tables";
import { NOTES_TABLE } from "@/lib/notes-core";

/**
 * Azure Table Storage clients. Same storage account as the backend's auth
 * (AUTH_STORAGE_CONNECTION): the web reads `users` (written only by the
 * backend) and owns `anotenotes`.
 */
const USERS_TABLE = "users";
export const USER_PK = "user";

let users: TableClient | null = null;
let notes: TableClient | null = null;
let notesReady: Promise<void> | null = null;

function connection(): string {
  const conn = process.env.AUTH_STORAGE_CONNECTION ?? "";
  if (!conn) throw new Error("AUTH_STORAGE_CONNECTION is not set");
  return conn;
}

export function usersTable(): TableClient {
  users ??= TableClient.fromConnectionString(connection(), USERS_TABLE);
  return users;
}

export async function notesTable(): Promise<TableClient> {
  notes ??= TableClient.fromConnectionString(connection(), NOTES_TABLE);
  const client = notes;
  notesReady ??= client.createTable().catch((e: { statusCode?: number }) => {
    if (e?.statusCode === 409) return; // already exists
    notesReady = null;
    throw e;
  });
  await notesReady;
  return client;
}

export function isNotFound(e: unknown): boolean {
  return (e as { statusCode?: number })?.statusCode === 404;
}
