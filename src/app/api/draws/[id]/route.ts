import { NextResponse } from "next/server";
import { db, err, getOwnedDraw, getUser, isAdminEmail } from "@/lib/server";

export const dynamic = "force-dynamic";

type Ctx = { params: { id: string } };

export async function GET(req: Request, { params }: Ctx) {
  const user = await getUser(req);
  if (!user) return err("Nao autenticado", 401);
  const draw = await getOwnedDraw(user, params.id);
  if (!draw) return err("Sorteio nao encontrado", 404);

  const { data, error } = await db()
    .from("participants")
    .select("id,name,drawn_at,target_id")
    .eq("draw_id", draw.id)
    .order("created_at");
  if (error) return err(error.message, 500);

  // O dono NAO ve quem tirou quem (estragaria a graca). Somente o admin ve.
  const admin = isAdminEmail(user.email);
  const participants = (data || []).map((p: any) => ({
    id: p.id,
    name: p.name,
    drawn: !!p.drawn_at,
    ...(admin ? { target: (data || []).find((t: any) => t.id === p.target_id)?.name ?? null } : {}),
  }));
  return NextResponse.json({ draw, participants });
}

export async function DELETE(req: Request, { params }: Ctx) {
  const user = await getUser(req);
  if (!user) return err("Nao autenticado", 401);
  const draw = await getOwnedDraw(user, params.id);
  if (!draw) return err("Sorteio nao encontrado", 404);
  const { error } = await db().from("draws").delete().eq("id", draw.id);
  if (error) return err(error.message, 500);
  return NextResponse.json({ ok: true });
}
