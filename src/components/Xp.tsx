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
