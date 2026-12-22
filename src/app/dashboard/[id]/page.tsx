"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { Banner, Window } from "@/components/Xp";
import { api } from "@/lib/client";
import { useMe } from "@/lib/useMe";

type Detail = {
  draw: { id: string; name: string; description: string | null; share_code: string };
  participants: { id: string; name: string; drawn: boolean; target?: string | null }[];
};

export default function DrawPage({ params }: { params: { id: string } }) {
  const me = useMe();
  const router = useRouter();
  const [d, setD] = useState<Detail | null>(null);
  const [names, setNames] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    try { setD(await api<Detail>(`/api/draws/${params.id}`)); } catch (e: any) { setError(e.message); }
  }, [params.id]);
  useEffect(() => { if (me) load(); }, [me, load]);

  async function add(e: FormEvent) {
    e.preventDefault(); setError("");
    const list = names.split(/[\n,;]+/).map((s) => s.trim()).filter(Boolean);
    if (!list.length) return;
    try { await api(`/api/draws/${params.id}/participants`, { method: "POST", body: JSON.stringify({ names: list }) }); setNames(""); load(); }
    catch (e: any) { setError(e.message); }
  }
  async function remove(pid: string) {
    setError("");
    try { await api(`/api/draws/${params.id}/participants?pid=${pid}`, { method: "DELETE" }); load(); }
    catch (e: any) { setError(e.message); }
  }
  async function reset() {
    if (!confirm("Zerar TODOS os sorteios deste evento? Todos terão que sortear de novo.")) return;
    try { await api(`/api/draws/${params.id}/reset`, { method: "POST" }); load(); } catch (e: any) { setError(e.message); }
  }
  async function del() {
    if (!confirm("Excluir este sorteio para sempre?")) return;
    try { await api(`/api/draws/${params.id}`, { method: "DELETE" }); router.push("/dashboard"); } catch (e: any) { setError(e.message); }
  }

  if (!me || (!d && !error)) return <Banner text="Carregando..." />;
  if (!d) return <><Banner text="Ops!" /><div className="err">⚠ {error}</div><Link href="/dashboard">Voltar</Link></>;

  const link = typeof window !== "undefined" ? `${window.location.origin}/s/${d.draw.share_code}` : "";
  const anyDrawn = d.participants.some((p) => p.drawn);

  return (
    <>
      <Banner text={d.draw.name} />
      <p><Link href="/dashboard">◀ Voltar</Link></p>
      <Window title="Link livre para os participantes" icon="🔗">
        <p>Mande este link para todo mundo. Cada pessoa escolhe quem é e sorteia.</p>
        <div className="row">
          <input readOnly value={link} onFocus={(e) => e.target.select()} />
          <button className="btn go" onClick={() => { navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 2000); }}>
            {copied ? "✔ Copiado!" : "📋 Copiar"}
          </button>
        </div>
      </Window>
      <Window title={`Participantes (${d.participants.length})`} icon="👥">
        {error && <div className="err">⚠ {error}</div>}
        {d.participants.length === 0 ? <p>Ninguém ainda.</p> : (
          <ul className="list">
            {d.participants.map((p) => (
              <li key={p.id}>
                <span>{p.drawn ? "✅" : "⏳"}</span>
                <span style={{ flex: 1 }}>{p.name}{p.target ? ` → ${p.target}` : ""}</span>
                <span>{p.drawn ? "já sorteou" : "aguardando"}</span>
                {!anyDrawn && <button className="btn" onClick={() => remove(p.id)}>✖</button>}
              </li>
            ))}
          </ul>
        )}
        {!anyDrawn && (
          <form onSubmit={add} style={{ marginTop: 12 }}>
            <label>Adicionar nomes (um por linha ou separados por vírgula)</label>
            <textarea rows={3} value={names} onChange={(e) => setNames(e.target.value)} placeholder={"Ana\nBruno\nCarla"} />
            <p><button className="btn go">➕ Adicionar</button></p>
          </form>
        )}
        {anyDrawn && <p className="ok">Já há sorteios feitos, então a lista de pessoas está travada. Você não vê quem tirou quem.</p>}
      </Window>
      <Window title="Zona de perigo" icon="⚠">
        <div className="row">
          <button className="btn" onClick={reset}>🔄 Zerar sorteios</button>
          <button className="btn danger" onClick={del}>🗑 Excluir sorteio</button>
        </div>
      </Window>
    </>
  );
}
