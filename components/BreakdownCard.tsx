"use client";

import { useEffect, useRef, useState } from "react";
import type { ScoreBreakdownItem } from "@/types";
import { TrendingUp, Clock, Coins, Layers, Activity, ShieldAlert } from "lucide-react";

interface BreakdownCardProps {
  items: ScoreBreakdownItem[];
}

const ICONS: Record<string, React.ReactNode> = {
  transactions: <TrendingUp size={15} />,
  contractInteractions: <Layers size={15} />,
  walletAge: <Clock size={15} />,
  tokenDiversity: <Coins size={15} />,
  defiActivity: <Activity size={15} />,
  suspiciousFlags: <ShieldAlert size={15} />,
};

function BreakdownRow({ item, animate }: { item: ScoreBreakdownItem; animate: boolean }) {
  const isPenalty = item.key === "suspiciousFlags";
  const pct = item.score / item.maxScore;
  const barColor = isPenalty
    ? "bg-gradient-to-r from-red-500 to-rose-400"
    : pct > 0.7
    ? "bg-gradient-to-r from-emerald-500 to-teal-400"
    : pct > 0.4
    ? "bg-gradient-to-r from-amber-500 to-orange-400"
    : "bg-gradient-to-r from-brand-600 to-brand-400";

  return (
    <div className="flex flex-col gap-1.5" id={`breakdown-${item.key}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className="flex items-center justify-center w-6 h-6 rounded-md"
            style={{
              background: "var(--bg-secondary)",
              color: isPenalty ? "#f87171" : "var(--text-secondary)",
            }}
          >
            {ICONS[item.key]}
          </span>
          <div>
            <span className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
              {item.label}
            </span>
            <p className="text-xs mt-0.5 hidden sm:block" style={{ color: "var(--text-muted)" }}>
              {item.description}
            </p>
          </div>
        </div>
        <div className="text-right flex-shrink-0 ml-2">
          <span className="text-sm font-bold tabular-nums" style={{ color: isPenalty ? "#f87171" : "var(--text-primary)" }}>
            {isPenalty ? `-${item.score}` : item.score}
          </span>
          <span className="text-xs ml-1" style={{ color: "var(--text-muted)" }}>
            / {item.maxScore}
          </span>
        </div>
      </div>

      {/* Bar */}
      <div className="breakdown-bar">
        <div
          className={`breakdown-bar-fill ${barColor}`}
          style={{ width: animate ? `${pct * 100}%` : "0%" }}
        />
      </div>
    </div>
  );
}

export function BreakdownCard({ items }: BreakdownCardProps) {
  const [animate, setAnimate] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setAnimate(true);
          obs.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="glass-card p-6"
      id="breakdown-card"
      role="region"
      aria-label="Score Breakdown"
    >
      <h3 className="text-base font-semibold mb-5" style={{ color: "var(--text-primary)" }}>
        Score Breakdown
      </h3>
      <div className="flex flex-col gap-5">
        {items.map((item) => (
          <BreakdownRow key={item.key} item={item} animate={animate} />
        ))}
      </div>
    </div>
  );
}
