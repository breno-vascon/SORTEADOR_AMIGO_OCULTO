import "./globals.css";
import type { Metadata } from "next";
import { Marquee, Taskbar, ToastHost } from "@/components/Xp";

export const metadata: Metadata = {
  title: "Amigo Oculto 2000 - Edição Windows XP",
  description: "Sorteie seu amigo oculto com muito brilho e glitter",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <div className="wrap">
          <Marquee text="★★★ BEM-VINDO AO SORTEADOR DE AMIGO OCULTO 2000 ★★★ O MELHOR SITE DA INTERNET ★★★ CRIE SEU SORTEIO GRÁTIS ★★★" />
          {children}
          <p className="center" style={{ color: "#fff", textShadow: "1px 1px 0 #000" }}>
            <img src="/gifs/new.gif" alt="" width={60} height={22} /> Melhor visto em 800x600 &nbsp;|&nbsp; Você é o visitante nº 000{"1337"}
          </p>
        </div>
        <ToastHost />
        <Taskbar links={[{ href: "/dashboard", label: "📁 Meus sorteios" }, { href: "/login", label: "🔑 Entrar" }]} />
      </body>
    </html>
  );
}
