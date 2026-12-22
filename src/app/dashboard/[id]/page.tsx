"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { Banner, Btn, Loading, Window, toast, useRun } from "@/components/Xp";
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
  const { busy, run } = useRun();

  const load = useCallback(async () => {
    try { setD(await api<Detail>(`/api/draws/${params.id}`)); } catch (e: any) { setError(e.message); }
  }, [params.id]);
  useEffect(() => { if (me) load(); }, [me, load]);

  function fail(e: any) { setError(e.message); toast(e.message, "err"); }
  function add(e: FormEvent) {
    e.preventDefault(); setError("");
    const list = names.split(/[\n,;]+/).map((s) => s.trim()).filter(Boolean);
    if (!list.length) return;
    run("add", async () => {
      try { await api(`/api/draws/${params.id}/participants`, { method: "POST", body: JSON.stringify({ names: list }) }); setNames(""); toast(`${list.length} participante(s) adicionado(s)`); await load(); }
      catch (e) { fail(e); }
    });
  }
  function remove(pid: string) {
    setError("");
    run("rm" + pid, async () => {
      try { await api(`/api/draws/${params.id}/participants?pid=${pid}`, { method: "DELETE" }); toast("Participante removido"); await load(); }
      catch (e) { fail(e); }
    });
  }
  function reset() {
    if (!confirm("Zerar TODOS os sorteios deste evento? Todos terão que sortear de novo.")) return;
    run("reset", async () => {
      try { await api(`/api/draws/${params.id}/reset`, { method: "POST" }); toast("Sorteios zerados"); await load(); } catch (e) { fail(e); }
    });
  }
  function del() {
    if (!confirm("Excluir este sorteio para sempre?")) return;
    run("del", async () => {
      try { await api(`/api/draws/${params.id}`, { method: "DELETE" }); toast("Sorteio excluído"); router.push("/dashboard"); await new Promise((r) => setTimeout(r, 4000)); } catch (e) { fail(e); }
    });
  }

  if (!me || (!d && !error)) return <Loading text="Carregando sorteio..." />;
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
          <button className="btn go" onClick={() => { navigator.clipboard.writeText(link); setCopied(true); toast("Link copiado!"); setTimeout(() => setCopied(false), 2000); }}>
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
                {!anyDrawn && <Btn busy={busy === "rm" + p.id} busyText="" onClick={() => remove(p.id)}>✖</Btn>}
              </li>
            ))}
          </ul>
        )}
        {!anyDrawn && (
          <form onSubmit={add} style={{ marginTop: 12 }}>
            <label>Adicionar nomes (um por linha ou separados por vírgula)</label>
            <textarea rows={3} value={names} onChange={(e) => setNames(e.target.value)} placeholder={"Ana\nBruno\nCarla"} />
            <p><Btn className="btn go" busy={busy === "add"} busyText="Adicionando...">➕ Adicionar</Btn></p>
          </form>
        )}
        {anyDrawn && <p className="ok">Já há sorteios feitos, então a lista de pessoas está travada. Você não vê quem tirou quem.</p>}
      </Window>
      <Window title="Zona de perigo" icon="⚠">
        <div className="row">
          <Btn busy={busy === "reset"} busyText="Zerando..." onClick={reset}>🔄 Zerar sorteios</Btn>
          <Btn className="btn danger" busy={busy === "del"} busyText="Excluindo..." onClick={del}>🗑 Excluir sorteio</Btn>
        </div>
      </Window>
    </>
  );
}
