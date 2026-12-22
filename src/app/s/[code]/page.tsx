"use client";
import { FormEvent, useEffect, useState } from "react";
import { Banner, Btn, Loading, Window } from "@/components/Xp";

type Info = { name: string; description: string | null; participants: { id: string; name: string; drawn: boolean }[] };

export default function Public({ params }: { params: { code: string } }) {
  const [info, setInfo] = useState<Info | null>(null);
  const [error, setError] = useState("");
  const [who, setWho] = useState("");
  const [pin, setPin] = useState("");
  const [result, setResult] = useState<{ target: string; again: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch(`/api/public/${params.code}`).then(async (r) => {
      const j = await r.json();
      if (!r.ok) setError(j.error || "Erro"); else setInfo(j);
    });
  }, [params.code]);

  const me = info?.participants.find((p) => p.id === who);

  async function go(e: FormEvent) {
    e.preventDefault(); setError(""); setBusy(true);
    try {
      const r = await fetch(`/api/public/${params.code}/draw`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ participantId: who, pin }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Erro");
      setResult(j);
    } catch (e: any) { setError(e.message); } finally { setBusy(false); }
  }

  if (error && !info) return <><Banner text="Ops!" /><div className="err">⚠ {error}</div></>;
  if (!info) return <Loading text="Abrindo sorteio..." />;

  if (result) {
    return (
      <>
        <Banner text={info.name} />
        <Window title="Seu amigo oculto é..." icon="🎉">
          <div className="center">
            <img src="/gifs/gift.gif" alt="" width={80} height={90} />
            <div className="result">{result.target}</div>
            <p className="blink"><b>Shhh! Não conte para ninguém!</b></p>
            <p>Para rever depois, volte a este link, escolha seu nome e digite seu PIN.</p>
          </div>
        </Window>
      </>
    );
  }

  return (
    <>
      <Banner text={info.name} />
      <Window title="Sortear amigo oculto" icon="🎲">
        {info.description && <p className="ok">{info.description}</p>}
        <form onSubmit={go}>
          <label>1. Quem é você?</label>
          <select required value={who} onChange={(e) => { setWho(e.target.value); setError(""); }}>
            <option value="">-- escolha seu nome --</option>
            {info.participants.map((p) => <option key={p.id} value={p.id}>{p.name}{p.drawn ? " (já sorteou)" : ""}</option>)}
          </select>
          <label>2. {me?.drawn ? "Digite seu PIN para rever" : "Crie um PIN de 4 números (para rever depois)"}</label>
          <input required inputMode="numeric" pattern="\d{4}" maxLength={4} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} placeholder="1234" />
          {error && <div className="err">⚠ {error}</div>}
          <p className="center">
            <Btn className="btn go" busy={busy} busyText="Sorteando..." disabled={!who}>{me?.drawn ? "👁 Rever meu amigo" : "🎁 SORTEAR!"}</Btn>
          </p>
          {busy && <div className="center"><img src="/gifs/construction.gif" alt="" /></div>}
        </form>
      </Window>
    </>
  );
}
