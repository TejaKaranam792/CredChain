"use client";

import { motion } from "framer-motion";
import { AlertCircle, ArrowUpCircle, Sparkles } from "lucide-react";
import type { AiInsights } from "@/types";

interface AILayerCardProps {
  insights: AiInsights;
}

export function AILayerCard({ insights }: AILayerCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="glass-card p-6 overflow-hidden relative"
      id="ai-insights-card"
    >
      {/* Decorative background element */}
      <div className="absolute -top-10 -right-10 w-32 h-32 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />
      
      <div className="flex items-center gap-2 mb-6">
        <div className="p-2 rounded-lg bg-brand-500/10 text-brand-500">
          <Sparkles size={18} />
        </div>
        <h3 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
          AI Reputation Analysis
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Reasons for drop/low score */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-rose-500 mb-2">
            <AlertCircle size={16} />
            <span>Reputation Constraints</span>
          </div>
          <ul className="space-y-3">
            {insights.droppedReasons.map((reason, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.1 }}
                className="text-sm p-3 rounded-xl border border-rose-500/10 bg-rose-500/5 leading-relaxed"
                style={{ color: "var(--text-secondary)" }}
              >
                {reason}
              </motion.li>
            ))}
          </ul>
        </div>

        {/* Actionable advice */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-500 mb-2">
            <ArrowUpCircle size={16} />
            <span>Growth Opportunities</span>
          </div>
          <ul className="space-y-3">
            {insights.improvementActions.map((action, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.1 }}
                className="text-sm p-3 rounded-xl border border-emerald-500/10 bg-emerald-500/5 leading-relaxed"
                style={{ color: "var(--text-secondary)" }}
              >
                {action}
              </motion.li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t" style={{ borderColor: "var(--border)" }}>
        <p className="text-[10px] uppercase tracking-wider font-bold opacity-40 text-center">
          Heuristic Analysis Engine v1.2 • Non-Deterministic Simulation
        </p>
      </div>
    </motion.div>
  );
}
