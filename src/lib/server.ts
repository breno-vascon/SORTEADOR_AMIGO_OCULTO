import { createClient, SupabaseClient, User } from "@supabase/supabase-js";
import { createHash, randomBytes } from "crypto";
import { NextResponse } from "next/server";

let cached: SupabaseClient | null = null;

export function db(): SupabaseClient {
  if (cached) return cached;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Falta NEXT_PUBLIC_SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY");
  cached = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return cached;
}

export function isAdminEmail(email?: string | null): boolean {
  const admin = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  return !!admin && !!email && email.trim().toLowerCase() === admin;
}

export async function getUser(req: Request): Promise<User | null> {
  const header = req.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) return null;
  const { data, error } = await db().auth.getUser(token);
  if (error || !data.user) return null;
  return data.user;
}

export function err(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export function hashPin(pin: string, drawId: string): string {
  return createHash("sha256").update(`${drawId}:${pin}`).digest("hex");
}

export function newShareCode(): string {
  return randomBytes(6).toString("base64url");
}

/** Retorna o sorteio se o usuario for dono ou admin. */
export async function getOwnedDraw(user: User, drawId: string) {
  const { data } = await db().from("draws").select("*").eq("id", drawId).maybeSingle();
  if (!data) return null;
  if (data.owner_id !== user.id && !isAdminEmail(user.email)) return null;
  return data as { id: string; owner_id: string; name: string; description: string | null; share_code: string; created_at: string };
}
