"use client";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Banner, Window } from "@/components/Xp";
import { supabase } from "@/lib/client";

export default function Login() {
  const router = useRouter();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(""); setMsg(""); setBusy(true);
    try {
      if (mode === "up") {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        if (!data.session) { setMsg("Cadastro feito! Confirme o e-mail que enviamos e depois entre."); setMode("in"); return; }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Erro");
    } finally { setBusy(false); }
  }

  return (
    <>
      <Banner text="Amigo Oculto" />
      <div style={{ maxWidth: 440, margin: "0 auto" }}>
        <Window title={mode === "in" ? "Entrar no Windows" : "Novo usuário"} icon="🔑">
          <form onSubmit={submit}>
            <label>E-mail</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            <label>Senha</label>
            <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
            {error && <div className="err">⚠ {error}</div>}
            {msg && <div className="ok">{msg}</div>}
            <div className="row" style={{ marginTop: 12 }}>
              <button className="btn go" disabled={busy}>{mode === "in" ? "OK" : "Cadastrar"}</button>
              <button type="button" className="btn" onClick={() => { setMode(mode === "in" ? "up" : "in"); setError(""); }}>
                {mode === "in" ? "Criar conta" : "Já tenho conta"}
              </button>
            </div>
          </form>
        </Window>
      </div>
    </>
  );
}
