import { NextResponse } from "next/server";
import { db, err, getUser, newShareCode } from "@/lib/server";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const user = await getUser(req);
  if (!user) return err("Nao autenticado", 401);
  const { data, error } = await db()
    .from("draws")
    .select("id,name,description,share_code,created_at,participants(id,drawn_at)")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });
  if (error) return err(error.message, 500);
  const draws = (data || []).map((d: any) => ({
    id: d.id,
    name: d.name,
    description: d.description,
    share_code: d.share_code,
    created_at: d.created_at,
    total: d.participants.length,
    drawn: d.participants.filter((p: any) => p.drawn_at).length,
  }));
  return NextResponse.json({ draws });
}

export async function POST(req: Request) {
  const user = await getUser(req);
  if (!user) return err("Nao autenticado", 401);
  const body = await req.json().catch(() => ({}));
  const name = String(body.name || "").trim().slice(0, 80);
  const description = String(body.description || "").trim().slice(0, 300) || null;
  if (!name) return err("De um nome ao sorteio");

  const { data, error } = await db()
    .from("draws")
    .insert({ owner_id: user.id, name, description, share_code: newShareCode() })
    .select("id,share_code")
    .single();
  if (error) return err(error.message, 500);
  return NextResponse.json(data, { status: 201 });
}
