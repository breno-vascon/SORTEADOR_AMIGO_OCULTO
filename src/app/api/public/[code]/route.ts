import { NextResponse } from "next/server";
import { db, err } from "@/lib/server";

export const dynamic = "force-dynamic";

// Publico: devolve apenas nome do evento e lista de nomes (sem alvos).
export async function GET(_req: Request, { params }: { params: { code: string } }) {
  const { data: draw } = await db()
    .from("draws")
    .select("id,name,description")
    .eq("share_code", params.code)
    .maybeSingle();
  if (!draw) return err("Link invalido", 404);
  const { data } = await db()
    .from("participants")
    .select("id,name,drawn_at")
    .eq("draw_id", draw.id)
    .order("name");
  return NextResponse.json({
    name: draw.name,
    description: draw.description,
    participants: (data || []).map((p: any) => ({ id: p.id, name: p.name, drawn: !!p.drawn_at })),
  });
}
