import { NextResponse } from "next/server";
import { err, getUser, isAdminEmail } from "@/lib/server";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const user = await getUser(req);
  if (!user) return err("Nao autenticado", 401);
  return NextResponse.json({ id: user.id, email: user.email, name: user.user_metadata?.name ?? null, isAdmin: isAdminEmail(user.email) });
}
