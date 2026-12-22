import { NextResponse } from "next/server";
import { db, err, getOwnedDraw, getUser } from "@/lib/server";

export const dynamic = "force-dynamic";

type Ctx = { params: { id: string } };

export async function POST(req: Request, { params }: Ctx) {
  const user = await getUser(req);
  if (!user) return err("Nao autenticado", 401);
  const draw = await getOwnedDraw(user, params.id);
  if (!draw) return err("Sorteio nao encontrado", 404);

  const body = await req.json().catch(() => ({}));
  const names: string[] = (Array.isArray(body.names) ? body.names : [body.name])
    .map((n: unknown) => String(n || "").trim().slice(0, 60))
    .filter(Boolean);
  if (!names.length) return err("Informe ao menos um nome");

  // nao permite adicionar depois que alguem ja sorteou
  const { count } = await db()
    .from("participants")
    .select("id", { count: "exact", head: true })
    .eq("draw_id", draw.id)
    .not("drawn_at", "is", null);
  if (count && count > 0) return err("Ja ha sorteios realizados; nao da mais para adicionar pessoas");

  const unique = Array.from(new Set(names));
  const { error } = await db()
    .from("participants")
    .insert(unique.map((name) => ({ draw_id: draw.id, name })));
  if (error) return err(error.code === "23505" ? "Nome repetido neste sorteio" : error.message, 400);
  return NextResponse.json({ ok: true }, { status: 201 });
}

export async function DELETE(req: Request, { params }: Ctx) {
  const user = await getUser(req);
  if (!user) return err("Nao autenticado", 401);
  const draw = await getOwnedDraw(user, params.id);
  if (!draw) return err("Sorteio nao encontrado", 404);

  const pid = new URL(req.url).searchParams.get("pid");
  if (!pid) return err("pid obrigatorio");

  const { count } = await db()
    .from("participants")
    .select("id", { count: "exact", head: true })
    .eq("draw_id", draw.id)
    .not("drawn_at", "is", null);
  if (count && count > 0) return err("Ja ha sorteios realizados; nao da mais para remover pessoas");

  const { error } = await db().from("participants").delete().eq("id", pid).eq("draw_id", draw.id);
  if (error) return err(error.message, 500);
  return NextResponse.json({ ok: true });
}
