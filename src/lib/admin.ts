import { headers } from "next/headers";
import { and, eq, isNull } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/db";
import { adminApiKeys, users } from "@/db/schema";

export type AdminIdentity = {
  id: number;
  username: string;
  fullName: string | null;
  phone: string | null;
  isAdmin: true;
};

export async function hashAdminApiToken(token: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** Cookie sessions are preferred. Bearer keys are accepted only for server-to-server API calls. */
export async function getAdminUser(options: { allowApiToken?: boolean } = {}): Promise<AdminIdentity | null> {
  const sessionUser = await getCurrentUser(true);
  if (sessionUser?.isAdmin) return { ...sessionUser, isAdmin: true };
  if (sessionUser || options.allowApiToken === false) return null;

  const authorization = (await headers()).get("authorization") ?? "";
  const match = /^Bearer\s+(nq_live_[A-Za-z0-9_-]{43})$/i.exec(authorization.trim());
  if (!match) return null;

  const db = await getDb();
  const tokenHash = await hashAdminApiToken(match[1]);
  const [key] = await db.select().from(adminApiKeys)
    .where(and(eq(adminApiKeys.tokenHash, tokenHash), isNull(adminApiKeys.revokedAt)))
    .limit(1);
  if (!key || (key.expiresAt && key.expiresAt.getTime() <= Date.now())) return null;

  const [account] = await db.select({
    id: users.id, username: users.username, fullName: users.fullName, phone: users.phone,
  }).from(users).where(and(eq(users.id, key.createdBy), eq(users.isAdmin, true))).limit(1);
  if (!account || account.username.toLowerCase() !== "akhavan") return null;

  await db.update(adminApiKeys).set({ lastUsedAt: new Date() }).where(eq(adminApiKeys.id, key.id));
  return { ...account, isAdmin: true };
}

export function adminErrorResponse(message: string, status: 401 | 403 | 503) {
  return Response.json({ error: message }, { status });
}

/** The reserved `akhavan` account is the only site-manager identity. */
export async function getManagerUser(options: { allowApiToken?: boolean } = {}) {
  const user = await getAdminUser(options);
  return user && user.username.toLowerCase() === "akhavan" ? user : null;
}
