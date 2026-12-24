"use client";

import { motion } from "framer-motion";
import {
  CheckCircle2,
  Circle,
  Compass,
  Camera,
  Sparkles,
  Map,
  Heart,
  Plus,
} from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { siteConfig } from "@/lib/config";
import type { BucketListItem } from "@/lib/db";

const cfg = siteConfig.bucketList;
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
const API_URL = `${basePath}/api/bucket-list`;
const STORAGE_KEY = "love-bella-bucket-list-v1";

const CATEGORIES = ["Travel", "Cozy", "Life", "Adventure", "Milestone"] as const;

const categoryIconMap: Record<string, string> = {
  Travel: "compass",
  Cozy: "sparkles",
  Life: "heart",
  Adventure: "map",
  Milestone: "camera",
};

const iconMap: Record<string, typeof Compass> = {
  compass: Compass,
  sparkles: Sparkles,
  heart: Heart,
  map: Map,
  camera: Camera,
};

const colorMap: Record<string, string> = {
  Travel: "text-accent bg-accent/10 border-accent/20",
  Cozy: "text-gold bg-gold/10 border-gold/20",
  Life: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
  Adventure: "text-[#6A5CFF] bg-[#6A5CFF]/10 border-[#6A5CFF]/20",
  Milestone: "text-rose-400 bg-rose-400/10 border-rose-400/20",
};

function getInitialItems(): BucketListItem[] {
  return cfg.items.map((item, index) => ({
    id: index + 1,
    text: item.text,
    done: item.done,
    category: item.category,
    iconName: item.icon,
  }));
}

function readLocalStorage(): BucketListItem[] | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as BucketListItem[]) : null;
  } catch {
    return null;
  }
}

function writeLocalStorage(items: BucketListItem[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export const BucketListSection = () => {
  const [list, setList] = useState<BucketListItem[]>(getInitialItems);
  const [apiAvailable, setApiAvailable] = useState<boolean | null>(null);
  const [newText, setNewText] = useState("");
  const [newCategory, setNewCategory] = useState<string>("Travel");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    const loadBucketList = async () => {
      try {
        const res = await fetch(API_URL, { cache: "no-store" });
        const contentType = res.headers.get("content-type") || "";
        if (!res.ok || !contentType.includes("application/json")) {
          throw new Error("API unavailable");
        }
        const data = (await res.json()) as { items?: BucketListItem[] };
        if (active && Array.isArray(data.items)) {
          setList(data.items);
          setApiAvailable(true);
          return;
        }
        throw new Error("Invalid API payload");
      } catch {
        if (!active) return;
        setApiAvailable(false);
        const cached = readLocalStorage();
        if (cached) {
          setList(cached);
        }
      }
    };

    loadBucketList();
    return () => {
      active = false;
    };
  }, []);

  const toggleItem = async (id: number) => {
    const optimisticList = list.map((item) =>
      item.id === id ? { ...item, done: !item.done } : item
    );
    setList(optimisticList);

    if (apiAvailable === false) {
      writeLocalStorage(optimisticList);
      return;
    }

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "toggle", id }),
      });
      const contentType = res.headers.get("content-type") || "";
      if (!res.ok || !contentType.includes("application/json")) {
        throw new Error("API unavailable");
      }
      const data = (await res.json()) as { items?: BucketListItem[] };
      if (Array.isArray(data.items)) {
        setList(data.items);
        setApiAvailable(true);
      }
    } catch {
      setApiAvailable(false);
      writeLocalStorage(optimisticList);
    }
  };

  const handleAddDream = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newText.trim();
    if (!trimmed || trimmed.length > 140 || isSubmitting) return;

    setIsSubmitting(true);
    const nextId =
      list.length > 0 ? Math.max(...list.map((item) => item.id)) + 1 : 1;
    const optimisticItem: BucketListItem = {
      id: nextId,
      text: trimmed,
      done: false,
      category: newCategory,
      iconName: categoryIconMap[newCategory] || "compass",
    };
    const optimisticList = [...list, optimisticItem];

    setList(optimisticList);
    setNewText("");

    if (apiAvailable === false) {
      writeLocalStorage(optimisticList);
      setIsSubmitting(false);
      return;
    }

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add",
          text: trimmed,
          category: newCategory,
        }),
      });
      const contentType = res.headers.get("content-type") || "";
      if (!res.ok || !contentType.includes("application/json")) {
        throw new Error("API unavailable");
      }
      const data = (await res.json()) as { items?: BucketListItem[] };
      if (Array.isArray(data.items)) {
        setList(data.items);
        setApiAvailable(true);
      }
    } catch {
      setApiAvailable(false);
      writeLocalStorage(optimisticList);
    } finally {
      setIsSubmitting(false);
    }
  };

  const completedCount = list.filter((item) => item.done).length;
  const percentage =
    list.length > 0 ? Math.round((completedCount / list.length) * 100) : 0;

  return (
    <section className="min-h-screen w-full py-32 px-4 relative z-10 pointer-events-auto flex flex-col items-center">
      <div className="max-w-4xl w-full text-center mb-16">
        <h2 className="text-4xl sm:text-5xl font-bold mb-4 tracking-tight text-white">
          {cfg.heading}
        </h2>
        <p className="text-neutral-400 font-sans font-light max-w-md mx-auto text-sm sm:text-base">
          {cfg.description}
        </p>
      </div>

      <div className="w-full max-w-2xl flex flex-col gap-6">
        {/* Progress Tracker Card */}
        <div className="glass-card p-6 rounded-2xl border border-white/[0.05] shadow-lg mb-4">
          <div className="flex justify-between items-center mb-4">
            <span className="text-xs uppercase tracking-wider font-semibold text-neutral-400 font-sans">
              {cfg.progressLabel}
            </span>
            <span className="text-sm font-bold text-accent font-sans">
              {completedCount} of {list.length} dreams completed ({percentage}%)
            </span>
          </div>
          {/* Progress Bar Track */}
          <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${percentage}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="h-full bg-gradient-to-r from-primary via-accent to-gold rounded-full"
            />
          </div>
        </div>

        {/* Bucket List Items */}
        <ul className="space-y-4">
          {list.map((item, i) => {
            const ItemIcon = iconMap[item.iconName] || Compass;
            const badgeColor =
              colorMap[item.category] ||
              "text-neutral-300 bg-neutral-300/10 border-neutral-300/20";
            return (
              <motion.li
                key={item.id}
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                onClick={() => toggleItem(item.id)}
                className="glass-card p-4 sm:p-5 rounded-2xl border border-white/[0.05] flex items-center gap-4 cursor-pointer hover:bg-white/[0.02] active:scale-[0.99] transition-all duration-300"
              >
                {/* Custom Checkbox button with Scale effect */}
                <motion.div whileTap={{ scale: 0.85 }} className="shrink-0">
                  {item.done ? (
                    <CheckCircle2 className="w-7 h-7 text-accent fill-accent/15 shrink-0" />
                  ) : (
                    <Circle className="w-7 h-7 text-neutral-600 hover:text-white shrink-0 transition-colors" />
                  )}
                </motion.div>

                {/* Category Badge & Text Details */}
                <div className="flex-1 flex flex-col gap-1.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <div
                      className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] font-semibold tracking-wider uppercase font-sans ${badgeColor}`}
                    >
                      <ItemIcon className="w-3 h-3" />
                      <span>{item.category}</span>
                    </div>
                  </div>
                  <span
                    className={`text-base sm:text-lg font-sans font-light truncate leading-normal transition-all duration-300 ${
                      item.done
                        ? "text-neutral-500 line-through"
                        : "text-neutral-200"
                    }`}
                  >
                    {item.text}
                  </span>
                </div>
              </motion.li>
            );
          })}
        </ul>

        {/* Inline Add Dream Form */}
        <form
          onSubmit={handleAddDream}
          className="glass-card p-4 sm:p-5 rounded-2xl border border-white/[0.05] shadow-lg flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
        >
          <input
            type="text"
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            maxLength={140}
            placeholder="Add a new dream together..."
            aria-label="New bucket list dream"
            className="flex-1 min-w-0 bg-white/[0.03] border border-white/10 rounded-xl px-4 py-2.5 text-sm sm:text-base text-white placeholder:text-neutral-500 font-sans font-light focus:outline-none focus:border-accent/50 transition-colors"
          />
          <div className="flex items-center gap-3">
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              aria-label="Dream category"
              className="bg-[#0B0F1E] border border-white/10 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-neutral-200 font-sans focus:outline-none focus:border-accent/50 transition-colors"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={!newText.trim() || isSubmitting}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary to-accent text-white font-sans font-semibold text-sm shadow-[0_0_20px_rgba(106,92,255,0.35)] hover:shadow-[0_0_25px_rgba(106,92,255,0.55)] active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
};
