"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Banner, Btn, Loading, Window, toast, useRun } from "@/components/Xp";
import { api } from "@/lib/client";
import { useMe } from "@/lib/useMe";

type Overview = {
  users: { id: string; name: string | null; email: string; created_at: string; last_sign_in_at: string | null; draws: number }[];
  draws: { id: string; name: string; share_code: string; created_at: string; owner_email: string; owner_name: string | null;
    participants: { id: string; name: string; drawn: boolean; target: string | null }[] }[];
};

const fmt = (s: string | null) => (s ? new Date(s).toLocaleString("pt-BR") : "-");

export default function Admin() {
  const me = useMe();
  const [o, setO] = useState<Overview | null>(null);
  const [error, setError] = useState("");
  const { busy, run } = useRun();

  useEffect(() => {
    if (me) api<Overview>("/api/admin/overview").then(setO).catch((e) => setError(e.message));
  }, [me]);

  function del(id: string) {
    if (!confirm("Excluir este sorteio?")) return;
    run("del" + id, async () => {
      try { await api(`/api/draws/${id}`, { method: "DELETE" }); setO(await api<Overview>("/api/admin/overview")); toast("Sorteio excluído"); }
      catch (e: any) { setError(e.message); toast(e.message, "err"); }
    });
  }

  if (!me) return <Loading text="Verificando acesso..." />;
  if (error && !o) return <><Banner text="Acesso negado" /><div className="err">⚠ {error}</div><Link href="/dashboard">Voltar</Link></>;
  if (!o) return <Loading text="Carregando painel..." />;

  return (
    <>
      <Banner text="Painel Admin" />
      <p><Link href="/dashboard">◀ Voltar</Link></p>
      {error && <div className="err">⚠ {error}</div>}
      <Window title={`Usuários (${o.users.length})`} icon="👥">
        <div style={{ overflowX: "auto" }}>
          <table>
            <thead><tr><th>Nome</th><th>E-mail</th><th>Cadastro</th><th>Último login</th><th>Sorteios</th></tr></thead>
            <tbody>{o.users.map((u) => (
              <tr key={u.id}><td>{u.name ?? "-"}</td><td>{u.email}</td><td>{fmt(u.created_at)}</td><td>{fmt(u.last_sign_in_at)}</td><td>{u.draws}</td></tr>
            ))}</tbody>
          </table>
        </div>
      </Window>
      <Window title={`Todos os sorteios (${o.draws.length})`} icon="🎁">
        {o.draws.map((d) => (
          <div key={d.id} className="inset" style={{ marginBottom: 10 }}>
            <div className="row">
              <b style={{ flex: 1 }}>{d.name}</b>
              <Link href={`/s/${d.share_code}`}>link público</Link>
              <Btn className="btn danger" busy={busy === "del" + d.id} busyText="" onClick={() => del(d.id)}>🗑</Btn>
            </div>
            <small>Dono: {d.owner_name ? `${d.owner_name} (${d.owner_email})` : d.owner_email} · criado em {fmt(d.created_at)}</small>
            <table style={{ marginTop: 6 }}>
              <thead><tr><th>Participante</th><th>Tirou</th></tr></thead>
              <tbody>{d.participants.map((p) => (
                <tr key={p.id}><td>{p.name}</td><td>{p.drawn ? p.target : "— ainda não sorteou"}</td></tr>
              ))}</tbody>
            </table>
          </div>
        ))}
      </Window>
    </>
  );
}
