"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Circle, Compass, Camera, Sparkles, Map, Heart } from "lucide-react";
import { useState } from "react";
import { siteConfig } from "@/lib/config";

const cfg = siteConfig.bucketList;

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

export const BucketListSection = () => {
  const [list, setList] = useState(cfg.items.map((item, index) => ({
    id: index + 1,
    text: item.text,
    done: item.done,
    category: item.category,
    iconName: item.icon,
  })));

  const toggleItem = (id: number) => {
    setList(list.map(item => item.id === id ? { ...item, done: !item.done } : item));
  };

  const completedCount = list.filter(item => item.done).length;
  const percentage = Math.round((completedCount / list.length) * 100);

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
            const badgeColor = colorMap[item.category] || "text-neutral-300 bg-neutral-300/10 border-neutral-300/20";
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
                <motion.div 
                  whileTap={{ scale: 0.85 }}
                  className="shrink-0"
                >
                  {item.done ? (
                    <CheckCircle2 className="w-7 h-7 text-accent fill-accent/15 shrink-0" />
                  ) : (
                    <Circle className="w-7 h-7 text-neutral-600 hover:text-white shrink-0 transition-colors" />
                  )}
                </motion.div>

                {/* Category Badge & Text Details */}
                <div className="flex-1 flex flex-col gap-1.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <div className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] font-semibold tracking-wider uppercase font-sans ${badgeColor}`}>
                      <ItemIcon className="w-3 h-3" />
                      <span>{item.category}</span>
                    </div>
                  </div>
                  <span className={`text-base sm:text-lg font-sans font-light truncate leading-normal transition-all duration-300 ${
                    item.done ? 'text-neutral-500 line-through' : 'text-neutral-200'
                  }`}>
                    {item.text}
                  </span>
                </div>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};
