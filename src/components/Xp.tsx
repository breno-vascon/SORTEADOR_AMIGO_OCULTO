"use client";
import Link from "next/link";
import { ReactNode, useEffect, useState } from "react";

export function Window({ title, icon = "💾", children }: { title: string; icon?: string; children: ReactNode }) {
  return (
    <div className="win">
      <div className="win-title">
        <span>{icon}</span>
        <span className="t">{title}</span>
        <span className="win-btn">_</span>
        <span className="win-btn">□</span>
        <span className="win-btn x">X</span>
      </div>
      <div className="win-body">{children}</div>
    </div>
  );
}

export function Banner({ text }: { text: string }) {
  return (
    <>
      <div className="gifs">
        <img src="/gifs/star.gif" alt="" width={48} height={48} />
        <img src="/gifs/gift.gif" alt="" width={60} height={68} />
        <h1 className="rainbow-text">{text}</h1>
        <img src="/gifs/gift.gif" alt="" width={60} height={68} />
        <img src="/gifs/star.gif" alt="" width={48} height={48} />
      </div>
      <img src="/gifs/rainbow.gif" alt="" style={{ width: "100%", height: 12, display: "block", marginBottom: 10 }} />
    </>
  );
}

function Clock() {
  const [t, setT] = useState("");
  useEffect(() => {
    const f = () => setT(new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }));
    f();
    const i = setInterval(f, 10000);
    return () => clearInterval(i);
  }, []);
  return <>{t}</>;
}

export function Taskbar({ links = [] }: { links?: { href: string; label: string }[] }) {
  return (
    <div className="taskbar">
      <Link href="/" className="start">🪟 iniciar</Link>
      <div className="tasks">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="task">{l.label}</Link>
        ))}
      </div>
      <div className="tray">🔊 &nbsp;<Clock /></div>
    </div>
  );
}

export function Marquee({ text }: { text: string }) {
  return <div className="marquee"><span>{text}</span></div>;
}

/* ---------- Feedback de carregamento ---------- */

export function Loading({ text = "Carregando..." }: { text?: string }) {
  return (
    <div style={{ maxWidth: 420, margin: "40px auto" }}>
      <Window title="Aguarde..." icon="⌛">
        <div className="center">
          <div className="spin" style={{ fontSize: 36 }}>⌛</div>
          <p><b>{text}</b></p>
          <div className="progress"><div className="progress-bar" /></div>
        </div>
      </Window>
    </div>
  );
}

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { busy?: boolean; busyText?: string };

export function Btn({ busy, busyText, children, className = "btn", disabled, ...rest }: BtnProps) {
  return (
    <button {...rest} className={`${className}${busy ? " loading" : ""}`} disabled={disabled || busy}>
      {busy ? <><span className="spin">⌛</span> {busyText ?? "Aguarde..."}</> : children}
    </button>
  );
}

/** Executa uma acao async marcando qual chave esta ocupada. */
export function useRun() {
  const [busy, setBusy] = useState<string | null>(null);
  async function run(key: string, fn: () => Promise<unknown>) {
    setBusy(key);
    try { await fn(); } finally { setBusy(null); }
  }
  return { busy, run };
}

/* ---------- Toasts ---------- */

export function toast(message: string, kind: "ok" | "err" = "ok") {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("xp-toast", { detail: { message, kind } }));
}

export function ToastHost() {
  const [items, setItems] = useState<{ id: number; message: string; kind: string }[]>([]);
  useEffect(() => {
    let n = 0;
    const h = (e: Event) => {
      const { message, kind } = (e as CustomEvent).detail;
      const id = ++n;
      setItems((l) => [...l, { id, message, kind }]);
      setTimeout(() => setItems((l) => l.filter((x) => x.id !== id)), 3500);
    };
    window.addEventListener("xp-toast", h);
    return () => window.removeEventListener("xp-toast", h);
  }, []);
  return (
    <div className="toasts">
      {items.map((t) => (
        <div key={t.id} className={`toast ${t.kind}`}>
          <b>{t.kind === "err" ? "❌ Erro" : "✅ Pronto"}</b>
          <div>{t.message}</div>
        </div>
      ))}
    </div>
  );
}
