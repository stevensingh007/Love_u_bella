"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Eye, MousePointerClick, RefreshCw, Trash2, Heart } from "lucide-react";

interface TapPoint {
  xPct: number;
  yPct: number;
  docYPct: number;
  label: string;
  viewport: string;
  ts: string;
}

interface StatsResponse {
  visits: number;
  buttonCounts: Record<string, number>;
  taps: TapPoint[];
  lastActiveAt: string | null;
  storage?: string;
}

export default function StatsPage() {
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/track", { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as StatsResponse;
      setStats(data);
    } catch {
      setError("Analytics API is only available on server/Vercel deployments (not static GitHub Pages).");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const handleReset = async () => {
    await fetch("/api/track", { method: "DELETE" });
    await loadStats();
  };

  const sortedButtons = stats
    ? Object.entries(stats.buttonCounts).sort((a, b) => b[1] - a[1])
    : [];

  const noClicks = stats?.buttonCounts["quiz_no_click"] || 0;
  const yesClicks = stats?.buttonCounts["quiz_yes_click"] || 0;

  return (
    <main className="min-h-screen bg-[#070514] text-white px-4 py-12 font-sans">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs text-neutral-400 hover:text-white mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Website
            </Link>
            <h1 className="text-3xl font-serif font-bold text-white flex items-center gap-2.5">
              <Heart className="w-6 h-6 text-pink-400 fill-pink-400/30" />
              Private Activity & Tap Stats
            </h1>
            <p className="text-xs text-neutral-400 mt-1">
              Storage: <span className="text-pink-300 font-mono">{stats?.storage || "..."}</span>
              {stats?.lastActiveAt && (
                <> · Last activity: {new Date(stats.lastActiveAt).toLocaleString()}</>
              )}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={loadStats}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 text-xs font-medium transition active:scale-95"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-200 text-xs font-medium transition active:scale-95"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-200 text-sm">
            {error}
          </div>
        )}

        {/* Top Summary Cards */}
        {stats && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-white/[0.04] border border-white/10">
                <div className="flex items-center gap-2 text-xs text-neutral-400 mb-1">
                  <Eye className="w-3.5 h-3.5 text-purple-400" />
                  Total Visits
                </div>
                <div className="text-3xl font-bold text-white">{stats.visits}</div>
              </div>
              <div className="p-5 rounded-2xl bg-white/[0.04] border border-white/10">
                <div className="flex items-center gap-2 text-xs text-neutral-400 mb-1">
                  <MousePointerClick className="w-3.5 h-3.5 text-pink-400" />
                  Total Taps Logged
                </div>
                <div className="text-3xl font-bold text-white">{stats.taps.length}</div>
              </div>
              <div className="p-5 rounded-2xl bg-pink-500/10 border border-pink-500/25">
                <div className="text-xs text-pink-200/80 mb-1">&ldquo;No&rdquo; Button Attempts</div>
                <div className="text-3xl font-bold text-pink-300">{noClicks}</div>
              </div>
              <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25">
                <div className="text-xs text-emerald-200/80 mb-1">&ldquo;Yes&rdquo; Button Clicks</div>
                <div className="text-3xl font-bold text-emerald-300">{yesClicks}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Button Click Breakdown */}
              <div className="p-6 rounded-2xl bg-white/[0.04] border border-white/10">
                <h2 className="text-lg font-semibold mb-4">Button & Element Click Counts</h2>
                {sortedButtons.length === 0 ? (
                  <p className="text-sm text-neutral-500">No button clicks recorded yet.</p>
                ) : (
                  <ul className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                    {sortedButtons.map(([label, count]) => (
                      <li
                        key={label}
                        className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] text-sm"
                      >
                        <span className="text-neutral-200 truncate">{label}</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-pink-500/20 text-pink-300 font-mono text-xs font-semibold shrink-0">
                          {count}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Tap Heatmap Canvas */}
              <div className="p-6 rounded-2xl bg-white/[0.04] border border-white/10">
                <h2 className="text-lg font-semibold mb-1">Page Tap Heatmap (Full Scroll Height)</h2>
                <p className="text-xs text-neutral-400 mb-4">
                  Top = Hero (0%), Bottom = Footer (100%). Hover any glowing dot for details.
                </p>
                <div className="relative w-full h-96 rounded-xl bg-[#04030f] border border-white/10 overflow-hidden">
                  {/* Section guide lines */}
                  {[20, 40, 60, 80].map((pct) => (
                    <div
                      key={pct}
                      style={{ top: `${pct}%` }}
                      className="absolute inset-x-0 border-t border-dashed border-white/[0.06] pointer-events-none"
                    />
                  ))}
                  {stats.taps.map((tap, idx) => (
                    <div
                      key={`${tap.ts}-${idx}`}
                      title={`${tap.label} (${tap.xPct}%, ${tap.docYPct}% down) · ${tap.viewport} · ${new Date(tap.ts).toLocaleTimeString()}`}
                      style={{
                        left: `${tap.xPct}%`,
                        top: `${tap.docYPct}%`,
                      }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-pink-500/70 shadow-[0_0_12px_rgba(236,72,153,0.9)] border border-white/50 hover:scale-150 transition-transform cursor-pointer"
                    />
                  ))}
                  {stats.taps.length === 0 && (
                    <div className="absolute inset-0 flex items-center justify-center text-xs text-neutral-500">
                      No taps logged yet.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
