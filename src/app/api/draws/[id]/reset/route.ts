import { NextResponse } from "next/server";
import { db, err, getOwnedDraw, getUser } from "@/lib/server";

export const dynamic = "force-dynamic";

// Zera todos os sorteios de um evento (dono ou admin).
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const user = await getUser(req);
  if (!user) return err("Nao autenticado", 401);
  const draw = await getOwnedDraw(user, params.id);
  if (!draw) return err("Sorteio nao encontrado", 404);
  const { error } = await db()
    .from("participants")
    .update({ target_id: null, drawn_at: null, pin_hash: null })
    .eq("draw_id", draw.id);
  if (error) return err(error.message, 500);
  return NextResponse.json({ ok: true });
}
