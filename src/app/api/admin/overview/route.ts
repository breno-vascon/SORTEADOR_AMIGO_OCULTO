import { NextResponse } from "next/server";
import { db, err, getUser, isAdminEmail } from "@/lib/server";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const user = await getUser(req);
  if (!user || !isAdminEmail(user.email)) return err("Acesso negado", 403);
  const supa = db();

  const users: any[] = [];
  for (let page = 1; page <= 50; page++) {
    const { data, error } = await supa.auth.admin.listUsers({ page, perPage: 200 });
    if (error) return err(error.message, 500);
    users.push(...data.users);
    if (data.users.length < 200) break;
  }

  const { data: draws, error } = await supa
    .from("draws")
    .select("id,owner_id,name,description,share_code,created_at,participants(id,name,target_id,drawn_at)")
    .order("created_at", { ascending: false });
  if (error) return err(error.message, 500);

  const nameById = new Map(users.map((u) => [u.id, u.user_metadata?.name]));
  const emailById = new Map(users.map((u) => [u.id, u.email]));
  return NextResponse.json({
    users: users.map((u) => ({
      id: u.id,
      email: u.email,
      name: u.user_metadata?.name ?? null,
      created_at: u.created_at,
      last_sign_in_at: u.last_sign_in_at,
      draws: (draws || []).filter((d: any) => d.owner_id === u.id).length,
    })),
    draws: (draws || []).map((d: any) => ({
      id: d.id,
      name: d.name,
      description: d.description,
      share_code: d.share_code,
      created_at: d.created_at,
      owner_email: emailById.get(d.owner_id) ?? d.owner_id,
      owner_name: nameById.get(d.owner_id) ?? null,
      participants: d.participants.map((p: any) => ({
        id: p.id,
        name: p.name,
        drawn: !!p.drawn_at,
        target: d.participants.find((t: any) => t.id === p.target_id)?.name ?? null,
      })),
    })),
  });
}
