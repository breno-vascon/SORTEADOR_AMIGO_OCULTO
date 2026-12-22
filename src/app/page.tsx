import Link from "next/link";
import { Banner, Window } from "@/components/Xp";

export default function Home() {
  return (
    <>
      <Banner text="Amigo Oculto" />
      <Window title="Bem-vindo.exe" icon="🎁">
        <div className="center">
          <p style={{ fontSize: 18 }}>
            <span className="wobble">🎅</span> Crie seu sorteio, mande o link para a galera e cada um descobre o seu amigo oculto sozinho! <span className="wobble">🎄</span>
          </p>
          <p className="blink" style={{ color: "red", fontWeight: "bold" }}>!!! 100% GRÁTIS !!!</p>
          <div className="row" style={{ justifyContent: "center" }}>
            <Link href="/login" className="btn go" style={{ textDecoration: "none" }}>▶ Criar meu sorteio</Link>
            <Link href="/dashboard" className="btn" style={{ textDecoration: "none" }}>📁 Meus sorteios</Link>
          </div>
        </div>
      </Window>
      <Window title="Como funciona" icon="❓">
        <ol>
          <li>Cadastre-se e crie um sorteio.</li>
          <li>Adicione os nomes dos participantes.</li>
          <li>Envie o link livre para todos. Cada um escolhe quem é e sorteia.</li>
          <li>Cada pessoa cria um PIN de 4 números para rever seu amigo depois.</li>
        </ol>
      </Window>
    </>
  );
}
