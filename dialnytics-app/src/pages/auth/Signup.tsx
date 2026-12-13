import { useState } from "react";
import { Link } from "react-router-dom";
import Hero from "./Hero";
import { callFn } from "../../lib/api";
import EyeIcon from "../../components/EyeIcon";

export default function Signup() {
  const [f, setF] = useState({ business: "", name: "", email: "", phone: "", password: "" });
  const [show, setShow] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const up = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(""); setBusy(true);
    try {
      await callFn("signup", f);
      setDone(true);
    } catch (e: any) {
      setErr(e?.message || "Could not create your account.");
    }
    setBusy(false);
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-[1.1fr_.9fr]">
      <Hero />
      <section className="flex items-center justify-center p-10">
        <div className="w-full max-w-[400px] card p-7 bg-gradient-to-b from-panel2 to-panel">
          {done ? (
            <div className="text-center">
              <h2 className="text-2xl font-bold">Request received</h2>
              <p className="text-muted text-sm mt-2">Your account is <b className="text-ink">pending approval</b>. The Dialnytics team will review your signup and activate your workspace.</p>
              <Link to="/login" className="btn btn-primary w-full mt-5">Back to sign in</Link>
            </div>
          ) : (
            <form onSubmit={submit}>
              <h2 className="text-2xl font-bold m-0">Create your account</h2>
              <div className="text-muted text-sm mt-1 mb-5">Set up your Dialnytics workspace in minutes.</div>
              <label className="label">Business name</label>
              <input className="input mb-3" placeholder="e.g. Coastal Sales LLC" value={f.business} onChange={up("business")} required />
              <label className="label">Your name</label>
              <input className="input mb-3" placeholder="e.g. Atiq Khan" value={f.name} onChange={up("name")} required />
              <label className="label">Email address</label>
              <input className="input mb-3" type="email" placeholder="owner@yourbusiness.com" value={f.email} onChange={up("email")} required />
              <label className="label">Phone number</label>
              <input className="input mb-3" placeholder="+92 300 1234567" value={f.phone} onChange={up("phone")} />
              <label className="label">Password</label>
              <div className="relative">
                <input className="input pr-11" type={show ? "text" : "password"} placeholder="At least 8 characters" value={f.password} onChange={up("password")} required minLength={8} />
                <button type="button" aria-label="Toggle password" onClick={() => setShow(!show)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-accent">
                  <EyeIcon off={!show} />
                </button>
              </div>
              {err && <div className="text-bad text-xs mt-2">{err}</div>}
              <button className="btn btn-primary w-full mt-5" disabled={busy}>{busy ? "Creating…" : "Create account →"}</button>
              <div className="text-center text-[11.5px] text-muted2 mt-3">Your request goes to the Dialnytics team as a New Signup for approval.</div>
              <div className="text-center text-sm text-muted mt-3 border-t border-line pt-3">
                Already have an account? <Link to="/login" className="text-accent font-semibold">Sign in</Link>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
