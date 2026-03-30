"use client";

import { motion } from "framer-motion";
import { Github, Twitter, ShieldCheck, Mail, Globe, CheckCircle2, User } from "lucide-react";
import type { CredentialItem } from "@/types";
import { formatDate } from "@/lib/utils";

interface HybridIdentityCardProps {
  credentials: CredentialItem[];
  address: string;
}

const PLATFORM_ICONS = {
  github: <Github size={16} />,
  twitter: <Twitter size={16} />,
  lens: <Globe size={16} />,
  ens: <Mail size={16} />,
  kyc: <ShieldCheck size={16} />,
};

const PLATFORM_COLORS = {
  github: "rgba(255, 255, 255, 0.1)",
  twitter: "rgba(29, 155, 240, 0.15)",
  lens: "rgba(163, 230, 53, 0.15)",
  ens: "rgba(99, 102, 241, 0.15)",
  kyc: "rgba(5, 150, 105, 0.15)",
};

const PLATFORM_TEXT_COLORS = {
  github: "#ffffff",
  twitter: "#1d9bf0",
  lens: "#a3e635",
  ens: "#818cf8",
  kyc: "#10b981",
};

export function HybridIdentityCard({ credentials, address }: HybridIdentityCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="glass-card p-6 overflow-hidden relative"
      id="hybrid-identity-card"
    >
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand-500 to-violet-600 flex items-center justify-center text-white shadow-lg shadow-brand-500/20">
              <User size={24} />
            </div>
            <div>
              <h3 className="text-base font-bold leading-none mb-1" style={{ color: "var(--text-primary)" }}>
                Unified Trust Graph
              </h3>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                Verified Identity Passport
              </p>
            </div>
          </div>
          <div className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
            Heuristic Sync Active
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {credentials.map((cred, i) => (
            <motion.div
              key={cred.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.1 }}
              className="group flex items-center gap-3 p-3 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 transition-all duration-200"
            >
              <div 
                className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                style={{ 
                  background: PLATFORM_COLORS[cred.platform as keyof typeof PLATFORM_COLORS],
                  color: PLATFORM_TEXT_COLORS[cred.platform as keyof typeof PLATFORM_TEXT_COLORS] 
                }}
              >
                {PLATFORM_ICONS[cred.platform as keyof typeof PLATFORM_ICONS]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold truncate uppercase tracking-tight" style={{ color: "var(--text-primary)" }}>
                    {cred.platform}
                  </p>
                  <CheckCircle2 size={12} className="text-emerald-500" />
                </div>
                <p className="text-xs truncate" style={{ color: "var(--text-muted)" }}>
                  {cred.username}
                </p>
              </div>
              <div className="text-[9px] font-medium opacity-40 uppercase" style={{ color: "var(--text-muted)" }}>
                Verified {formatDate(new Date(cred.verifiedAt)).split(",")[0]}
              </div>
            </motion.div>
          ))}

          {credentials.length === 0 && (
            <div className="col-span-full py-8 text-center border-2 border-dashed border-white/5 rounded-2xl">
              <p className="text-sm italic" style={{ color: "var(--text-muted)" }}>
                No external credentials linked to this wallet.
              </p>
            </div>
          )}
        </div>

        <div className="mt-2 p-3 rounded-xl bg-brand-500/5 border border-brand-500/10 flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-brand-500 animate-pulse shrink-0" />
          <p className="text-[11px] font-medium leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            Our heuristic engine verifies identity nodes by cross-referencing on-chain behavioral signatures with platform credentials.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
