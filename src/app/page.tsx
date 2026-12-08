"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  LogOut,
  Flame,
  Dumbbell,
  MessageSquare,
  UserCheck,
} from "lucide-react";
import { BottomNav } from "@/components/BottomNav";
import type { NavTab } from "@/types/recomp";

export default function RecompHomePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<NavTab>("chat");
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLock() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth", { method: "DELETE" });
      router.replace("/login");
      router.refresh();
    } catch {
      setLoggingOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      {/* Top App Bar */}
      <header className="sticky top-0 z-20 border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur-md">
        <div className="mx-auto max-w-md h-14 px-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            <span className="font-semibold tracking-tight text-base text-white">
              Recomp
            </span>
          </div>

          <button
            type="button"
            onClick={handleLock}
            disabled={loggingOut}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 px-2.5 py-1.5 text-xs text-zinc-300 transition cursor-pointer"
            title="Lock session"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{loggingOut ? "Locking..." : "Lock"}</span>
          </button>
        </div>
      </header>

      {/* Main Mobile Content Area */}
      <main className="flex-1 mx-auto w-full max-w-md px-4 pt-5 pb-24">
        {activeTab === "chat" && (
          <section className="space-y-4">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-medium mb-1.5">
                <MessageSquare className="w-4 h-4" />
                <span>Recomp Coach</span>
              </div>
              <h1 className="text-lg font-semibold text-white">
                Ready for your check-in
              </h1>
              <p className="text-sm text-zinc-400 mt-1">
                AI chat and natural-language logging will connect here in the
                upcoming MVP steps.
              </p>
            </div>
          </section>
        )}

        {activeTab === "dashboard" && (
          <section className="space-y-4">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-medium mb-1.5">
                <Flame className="w-4 h-4" />
                <span>Dashboard Shell</span>
              </div>
              <h1 className="text-lg font-semibold text-white">
                Nutrition & Recomposition Overview
              </h1>
              <p className="text-sm text-zinc-400 mt-1">
                Calories, protein targets, weight trends, and training
                consistency charts will render here.
              </p>
            </div>
          </section>
        )}

        {activeTab === "log" && (
          <section className="space-y-4">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-medium mb-1.5">
                <Dumbbell className="w-4 h-4" />
                <span>Quick Log Shell</span>
              </div>
              <h1 className="text-lg font-semibold text-white">
                Log Meals, Measurements & Workouts
              </h1>
              <p className="text-sm text-zinc-400 mt-1">
                Fast logging forms for daily intake, weekly measurements, and
                gym sessions will live here.
              </p>
            </div>
          </section>
        )}

        {activeTab === "profile" && (
          <section className="space-y-4">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-medium mb-1.5">
                <UserCheck className="w-4 h-4" />
                <span>Profile & Targets</span>
              </div>
              <h1 className="text-lg font-semibold text-white">
                Targets & Sheet Configuration
              </h1>
              <p className="text-sm text-zinc-400 mt-1">
                Your daily calorie, protein, and step targets plus connected
                sheet status will appear here.
              </p>
            </div>
          </section>
        )}
      </main>

      {/* Fixed Bottom Tab Navigation */}
      <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />
    </div>
  );
}
