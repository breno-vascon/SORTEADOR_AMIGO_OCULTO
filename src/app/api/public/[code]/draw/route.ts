import { NextResponse } from "next/server";
import { db, err, hashPin } from "@/lib/server";

export const dynamic = "force-dynamic";

/**
 * Body: { participantId, pin }
 * - Se a pessoa ainda nao sorteou: sorteia, grava o PIN e devolve o nome tirado.
 * - Se ja sorteou: exige o mesmo PIN para rever o resultado.
 */
export async function POST(req: Request, { params }: { params: { code: string } }) {
  const body = await req.json().catch(() => ({}));
  const participantId = String(body.participantId || "");
  const pin = String(body.pin || "");
  if (!/^\d{4}$/.test(pin)) return err("O PIN deve ter 4 numeros");

  const supa = db();
  const { data: draw } = await supa.from("draws").select("id").eq("share_code", params.code).maybeSingle();
  if (!draw) return err("Link invalido", 404);

  const { data: all } = await supa
    .from("participants")
    .select("id,name,pin_hash,target_id,drawn_at")
    .eq("draw_id", draw.id);
  const people = all || [];
  const me = people.find((p: any) => p.id === participantId);
  if (!me) return err("Pessoa nao encontrada", 404);
  if (people.length < 3) return err("O sorteio precisa de pelo menos 3 pessoas");

  const pinHash = hashPin(pin, draw.id);
  const nameOf = (id: string) => people.find((p: any) => p.id === id)?.name as string;

  if (me.drawn_at) {
    if (me.pin_hash !== pinHash) return err("PIN incorreto", 403);
    return NextResponse.json({ target: nameOf(me.target_id), again: true });
  }

  const taken = new Set(people.filter((p: any) => p.target_id).map((p: any) => p.target_id));
  const pendingDrawers = people.filter((p: any) => !p.drawn_at && p.id !== me.id).map((p: any) => p.id);
  const candidates = people.filter((p: any) => p.id !== me.id && !taken.has(p.id));

  // Evita beco sem saida: nao pode sobrar so 1 sorteador pendente com ele mesmo como unico alvo livre.
  const valid = candidates.filter((c: any) => {
    const remainingTargets = people.filter((p: any) => !taken.has(p.id) && p.id !== c.id).map((p: any) => p.id);
    if (pendingDrawers.length === 0) return true;
    return !(pendingDrawers.length === 1 && remainingTargets.length === 1 && remainingTargets[0] === pendingDrawers[0]);
  });
  const finalCandidates = valid.length ? valid : candidates;
  if (!finalCandidates.length) return err("Nao ha mais nomes disponiveis", 409);

  const pick = finalCandidates[Math.floor(Math.random() * finalCandidates.length)];

  // gravacao condicional evita corrida: so grava se ainda nao sorteou
  const { data: updated, error } = await supa
    .from("participants")
    .update({ target_id: pick.id, pin_hash: pinHash, drawn_at: new Date().toISOString() })
    .eq("id", me.id)
    .is("drawn_at", null)
    .select("id");
  if (error) return err(error.message, 500);
  if (!updated?.length) return err("Voce ja sorteou. Use seu PIN para rever.", 409);

  return NextResponse.json({ target: pick.name, again: false });
}
