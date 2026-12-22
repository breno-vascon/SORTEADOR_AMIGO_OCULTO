"use client";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Banner, Btn, Window, toast } from "@/components/Xp";
import { supabase } from "@/lib/client";

export default function Login() {
  const router = useRouter();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(""); setMsg(""); setBusy(true);
    try {
      if (mode === "up") {
        if (!name.trim()) throw new Error("Informe seu nome");
        if (password !== confirm) throw new Error("As senhas não conferem");
        const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { name: name.trim() } } });
        if (error) throw error;
        if (!data.session) { setMsg("Cadastro feito! Confirme o e-mail que enviamos e depois entre."); setMode("in"); setBusy(false); return; }
        toast("Conta criada! Entrando...");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast("Login feito! Redirecionando...");
      }
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Erro");
      toast(err.message || "Erro", "err");
      setBusy(false);
    }
  }

  return (
    <>
      <Banner text="Amigo Oculto" />
      <div style={{ maxWidth: 440, margin: "0 auto" }}>
        <Window title={mode === "in" ? "Entrar no Windows" : "Novo usuário"} icon="🔑">
          <form onSubmit={submit}>
            {mode === "up" && (
              <>
                <label>Nome</label>
                <input required maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
              </>
            )}
            <label>E-mail</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            <label>Senha</label>
            <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
            {mode === "up" && (
              <>
                <label>Confirmar senha</label>
                <input type="password" required minLength={6} value={confirm} onChange={(e) => setConfirm(e.target.value)} />
              </>
            )}
            {error && <div className="err">⚠ {error}</div>}
            {msg && <div className="ok">{msg}</div>}
            <div className="row" style={{ marginTop: 12 }}>
              <Btn className="btn go" busy={busy} busyText={mode === "in" ? "Entrando..." : "Cadastrando..."}>{mode === "in" ? "OK" : "Cadastrar"}</Btn>
              <button type="button" className="btn" disabled={busy} onClick={() => { setMode(mode === "in" ? "up" : "in"); setError(""); }}>
                {mode === "in" ? "Criar conta" : "Já tenho conta"}
              </button>
            </div>
          </form>
        </Window>
      </div>
    </>
  );
}
