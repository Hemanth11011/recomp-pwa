"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Lock, ArrowRight, ShieldCheck } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data?.error || "Incorrect passcode.");
        setLoading(false);
        return;
      }

      router.replace("/");
      router.refresh();
    } catch {
      setError("Network error while verifying passcode.");
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center px-5">
      <div className="w-full max-w-sm rounded-3xl border border-zinc-800 bg-zinc-900/80 p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 text-xs font-medium text-emerald-400">
            <ShieldCheck className="w-3.5 h-3.5" />
            Private Vault
          </div>
          <span className="text-xs font-mono text-zinc-500">RECOMP</span>
        </div>

        <div className="mb-6">
          <div className="w-11 h-11 rounded-2xl bg-zinc-800 border border-zinc-700/70 flex items-center justify-center mb-4">
            <Lock className="w-5 h-5 text-emerald-400" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Unlock Recomp
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Enter your personal passcode to access your daily logs, coach, and
            progress.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="passcode"
              className="block text-xs font-medium text-zinc-400 mb-1.5"
            >
              Passcode
            </label>
            <input
              id="passcode"
              type="password"
              inputMode="text"
              autoFocus
              required
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Enter passcode..."
              className="w-full rounded-xl bg-zinc-950 border border-zinc-800 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none px-4 py-3 text-sm text-white placeholder:text-zinc-600 transition"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !passcode.trim()}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:pointer-events-none text-zinc-950 font-semibold py-3 px-4 text-sm transition cursor-pointer"
          >
            {loading ? "Verifying..." : "Unlock App"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </main>
  );
}
