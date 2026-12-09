"use client";

import { useEffect, useState, type SubmitEvent } from "react";
import {
  Save,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
  Target,
  RotateCcw,
} from "lucide-react";
import {
  DEFAULT_MACRO_TARGETS,
  DEFAULT_PROFILE_MD,
  type MacroTargets,
} from "@/types/recomp";

export function ProfileEditor() {
  const [profileMd, setProfileMd] = useState<string>(DEFAULT_PROFILE_MD);
  const [targets, setTargets] = useState<MacroTargets>(DEFAULT_MACRO_TARGETS);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [isDefault, setIsDefault] = useState<boolean>(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const res = await fetch("/api/profile");
        const data = await res.json();

        if (!active) return;

        if (!res.ok) {
          setStatus({
            type: "error",
            message:
              data?.error || "Could not load profile from Google Sheets.",
          });
          setLoading(false);
          return;
        }

        setProfileMd(data.profileMd || DEFAULT_PROFILE_MD);
        setTargets(data.macroTargets || DEFAULT_MACRO_TARGETS);
        setIsDefault(Boolean(data.isDefault));
      } catch {
        if (active) {
          setStatus({
            type: "error",
            message: "Network error while fetching Profile_Config.",
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProfile();
    return () => {
      active = false;
    };
  }, []);

  function updateTarget<K extends keyof MacroTargets>(key: K, value: string) {
    const parsed = Number(value);
    setTargets((prev) => ({
      ...prev,
      [key]: Number.isFinite(parsed) ? parsed : 0,
    }));
  }

  async function handleSave(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);

    try {
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profileMd,
          macroTargets: targets,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setStatus({
          type: "error",
          message: data?.error || "Failed to save to Google Sheets.",
        });
        setSaving(false);
        return;
      }

      setIsDefault(false);
      setStatus({
        type: "success",
        message: "Saved to Profile_Config (A2 & B2) in Google Sheets.",
      });
    } catch {
      setStatus({
        type: "error",
        message: "Network error while saving Profile_Config.",
      });
    } finally {
      setSaving(false);
    }
  }

  function handleResetTemplate() {
    setProfileMd(DEFAULT_PROFILE_MD);
    setStatus(null);
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 flex items-center justify-center gap-2.5 text-sm text-zinc-400">
        <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
        <span>Syncing Profile_Config from Google Sheets...</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-4">
      {/* Daily Macro & Step Targets Card -> Profile_Config!B2 */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-medium">
            <Target className="w-4 h-4" />
            <span>Daily Targets (Profile_Config!B2)</span>
          </div>
          {isDefault && (
            <span className="rounded-full bg-amber-500/10 border border-amber-500/25 px-2 py-0.5 text-[10px] font-medium text-amber-300">
              Starter defaults
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-medium text-zinc-400 mb-1">
              Calories (kcal)
            </label>
            <input
              type="number"
              min={800}
              max={6000}
              value={targets.dailyCalorieTarget}
              onChange={(e) =>
                updateTarget("dailyCalorieTarget", e.target.value)
              }
              className="w-full rounded-xl bg-zinc-950 border border-zinc-800 focus:border-emerald-500 outline-none px-3 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-zinc-400 mb-1">
              Protein (g)
            </label>
            <input
              type="number"
              min={40}
              max={400}
              value={targets.dailyProteinTarget}
              onChange={(e) =>
                updateTarget("dailyProteinTarget", e.target.value)
              }
              className="w-full rounded-xl bg-zinc-950 border border-zinc-800 focus:border-emerald-500 outline-none px-3 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-zinc-400 mb-1">
              Carbs (g)
            </label>
            <input
              type="number"
              min={0}
              max={800}
              value={targets.dailyCarbsTarget}
              onChange={(e) => updateTarget("dailyCarbsTarget", e.target.value)}
              className="w-full rounded-xl bg-zinc-950 border border-zinc-800 focus:border-emerald-500 outline-none px-3 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-zinc-400 mb-1">
              Fat (g)
            </label>
            <input
              type="number"
              min={15}
              max={250}
              value={targets.dailyFatTarget}
              onChange={(e) => updateTarget("dailyFatTarget", e.target.value)}
              className="w-full rounded-xl bg-zinc-950 border border-zinc-800 focus:border-emerald-500 outline-none px-3 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-zinc-400 mb-1">
              Fiber (g)
            </label>
            <input
              type="number"
              min={0}
              max={120}
              value={targets.dailyFiberTarget}
              onChange={(e) => updateTarget("dailyFiberTarget", e.target.value)}
              className="w-full rounded-xl bg-zinc-950 border border-zinc-800 focus:border-emerald-500 outline-none px-3 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-zinc-400 mb-1">
              Daily Steps
            </label>
            <input
              type="number"
              min={1000}
              max={50000}
              step={500}
              value={targets.dailyStepTarget}
              onChange={(e) => updateTarget("dailyStepTarget", e.target.value)}
              className="w-full rounded-xl bg-zinc-950 border border-zinc-800 focus:border-emerald-500 outline-none px-3 py-2 text-sm text-white"
            />
          </div>
        </div>
      </div>

      {/* profile.md AI Context Editor -> Profile_Config!A2 */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-medium">
            <Sparkles className="w-4 h-4" />
            <span>profile.md AI Instructions (Profile_Config!A2)</span>
          </div>
          <button
            type="button"
            onClick={handleResetTemplate}
            className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-zinc-200 transition cursor-pointer"
            title="Restore starter template"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Starter template</span>
          </button>
        </div>

        <p className="text-xs text-zinc-400">
          Customize your regional food assumptions, whey protein scoop macros,
          and usual staples so Gemini logs meals accurately.
        </p>

        <textarea
          rows={10}
          value={profileMd}
          onChange={(e) => setProfileMd(e.target.value)}
          placeholder="Write your profile.md context here..."
          className="w-full rounded-xl bg-zinc-950 border border-zinc-800 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none p-3 font-mono text-xs leading-relaxed text-zinc-100 placeholder:text-zinc-600 transition"
        />
      </div>

      {/* Feedback Banner */}
      {status && (
        <div
          role="alert"
          className={`rounded-xl border px-3.5 py-2.5 text-xs flex items-center gap-2 ${
            status.type === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              : "border-red-500/30 bg-red-500/10 text-red-300"
          }`}
        >
          {status.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
          )}
          <span>{status.message}</span>
        </div>
      )}

      {/* Save Button */}
      <button
        type="submit"
        disabled={saving}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:pointer-events-none text-zinc-950 font-semibold py-3 px-4 text-sm transition cursor-pointer"
      >
        {saving ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Saving to Google Sheets...</span>
          </>
        ) : (
          <>
            <Save className="w-4 h-4" />
            <span>Save Profile & Targets</span>
          </>
        )}
      </button>
    </form>
  );
}
