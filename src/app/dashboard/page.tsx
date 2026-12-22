"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { Banner, Window } from "@/components/Xp";
import { api, supabase } from "@/lib/client";
import { useMe } from "@/lib/useMe";

type Draw = { id: string; name: string; description: string | null; share_code: string; created_at: string; total: number; drawn: number };

export default function Dashboard() {
  const me = useMe();
  const router = useRouter();
  const [draws, setDraws] = useState<Draw[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try { setDraws((await api<{ draws: Draw[] }>("/api/draws")).draws); } catch (e: any) { setError(e.message); }
  }, []);
  useEffect(() => { if (me) load(); }, [me, load]);

  async function create(e: FormEvent) {
    e.preventDefault(); setError("");
    try {
      const r = await api<{ id: string }>("/api/draws", { method: "POST", body: JSON.stringify({ name, description }) });
      router.push(`/dashboard/${r.id}`);
    } catch (e: any) { setError(e.message); }
  }

  async function logout() { await supabase.auth.signOut(); router.push("/"); }

  if (!me) return <Banner text="Carregando..." />;
  return (
    <>
      <Banner text="Meus Sorteios" />
      <Window title={`Usuário: ${me.name ?? me.email}`} icon="👤">
        <div className="row">
          {me.isAdmin && <Link href="/admin" className="btn danger" style={{ textDecoration: "none" }}>🛡 Painel Admin</Link>}
          <button className="btn" onClick={logout}>⏻ Sair</button>
        </div>
      </Window>
      <Window title="Novo sorteio" icon="✨">
        <form onSubmit={create}>
          <label>Nome do sorteio</label>
          <input required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} placeholder="Natal da Família" />
          <label>Descrição (opcional)</label>
          <textarea rows={2} maxLength={300} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Valor sugerido R$ 50" />
          {error && <div className="err">⚠ {error}</div>}
          <p><button className="btn go">🎁 Criar sorteio</button></p>
        </form>
      </Window>
      <Window title="Meus arquivos" icon="📁">
        {draws.length === 0 ? <p>Nenhum sorteio ainda. Crie o primeiro acima!</p> : (
          <ul className="list">
            {draws.map((d) => (
              <li key={d.id}>
                <span>🎁</span>
                <Link href={`/dashboard/${d.id}`} style={{ flex: 1, color: "inherit", fontWeight: "bold" }}>{d.name}</Link>
                <span>{d.drawn}/{d.total} sortearam</span>
              </li>
            ))}
          </ul>
        )}
      </Window>
    </>
  );
}
