"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { Banner, Btn, Loading, Window, toast, useRun } from "@/components/Xp";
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
  const [loaded, setLoaded] = useState(false);
  const { busy, run } = useRun();

  const load = useCallback(async () => {
    try { setDraws((await api<{ draws: Draw[] }>("/api/draws")).draws); } catch (e: any) { setError(e.message); }
    setLoaded(true);
  }, []);
  useEffect(() => { if (me) load(); }, [me, load]);

  function create(e: FormEvent) {
    e.preventDefault(); setError("");
    run("create", async () => {
      try {
        const r = await api<{ id: string }>("/api/draws", { method: "POST", body: JSON.stringify({ name, description }) });
        toast("Sorteio criado!");
        router.push(`/dashboard/${r.id}`);
        await new Promise((res) => setTimeout(res, 4000));
      } catch (e: any) { setError(e.message); toast(e.message, "err"); }
    });
  }

  function logout() { run("logout", async () => { await supabase.auth.signOut(); toast("Você saiu."); router.push("/"); }); }

  if (!me) return <Loading text="Verificando usuário..." />;
  return (
    <>
      <Banner text="Meus Sorteios" />
      <Window title={`Usuário: ${me.name ?? me.email}`} icon="👤">
        <div className="row">
          {me.isAdmin && <Link href="/admin" className="btn danger" style={{ textDecoration: "none" }}>🛡 Painel Admin</Link>}
          <Btn busy={busy === "logout"} busyText="Saindo..." onClick={logout}>⏻ Sair</Btn>
        </div>
      </Window>
      <Window title="Novo sorteio" icon="✨">
        <form onSubmit={create}>
          <label>Nome do sorteio</label>
          <input required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} placeholder="Natal da Família" />
          <label>Descrição (opcional)</label>
          <textarea rows={2} maxLength={300} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Valor sugerido R$ 50" />
          {error && <div className="err">⚠ {error}</div>}
          <p><Btn className="btn go" busy={busy === "create"} busyText="Criando...">🎁 Criar sorteio</Btn></p>
        </form>
      </Window>
      <Window title="Meus arquivos" icon="📁">
        {!loaded ? <Loading text="Carregando sorteios..." /> : draws.length === 0 ? <p>Nenhum sorteio ainda. Crie o primeiro acima!</p> : (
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
