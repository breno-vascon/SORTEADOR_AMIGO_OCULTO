"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, supabase } from "./client";

export type Me = { id: string; email: string; name: string | null; isAdmin: boolean };

/** Garante login; redireciona para /login se nao houver sessao. */
export function useMe() {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getSession();
      if (!data.session) return router.replace("/login");
      try { setMe(await api<Me>("/api/me")); } catch { router.replace("/login"); }
    })();
  }, [router]);
  return me;
}
