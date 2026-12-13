import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Logo from "../../components/Logo";
import { useAuth } from "../../lib/auth";
import Hero from "./Hero";

export default function Login() {
  const { signIn, configured } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(""); setBusy(true);
    const { error } = await signIn(email.trim(), pw);
    setBusy(false);
    if (error) setErr(error);
    else nav("/");
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-[1.1fr_.9fr]">
      <Hero />
      <section className="flex items-center justify-center p-10">
        <form onSubmit={submit} className="w-full max-w-[400px] card p-7 bg-gradient-to-b from-panel2 to-panel">
          <div className="lg:hidden mb-4"><Logo /></div>
          <h2 className="text-2xl font-bold m-0">Welcome back</h2>
          <div className="text-muted text-sm mt-1 mb-5">Sign in to your dialer.</div>
          {!configured && <div className="text-warn text-xs mb-3">Supabase isn't configured on this deploy yet.</div>}
          <label className="label">Email</label>
          <input className="input mb-4" type="email" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          <div className="flex items-center justify-between">
            <label className="label">Password</label>
            <span className="text-accent text-xs cursor-pointer" onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</span>
          </div>
          <input className="input" type={show ? "text" : "password"} placeholder="••••••••" value={pw} onChange={(e) => setPw(e.target.value)} />
          {err && <div className="text-bad text-xs mt-2">{err}</div>}
          <button className="btn btn-primary w-full mt-5" disabled={busy}>{busy ? "Signing in…" : "Sign in →"}</button>
          <div className="text-center text-sm text-muted mt-4">
            New to Dialnytics? <Link to="/signup" className="text-accent font-semibold">Create an account</Link>
          </div>
        </form>
      </section>
    </div>
  );
}
