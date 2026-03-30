"use client";

import type { ActivityItem } from "@/types";
import { formatRelativeTime } from "@/lib/utils";
import {
  ArrowRightLeft,
  Code2,
  Droplets,
  Image as ImageIcon,
  Share2,
  CheckSquare,
  ExternalLink,
} from "lucide-react";

interface ActivityCardProps {
  activity: ActivityItem[];
}

const TYPE_CONFIG: Record<
  ActivityItem["type"],
  { label: string; icon: React.ReactNode; color: string; bg: string }
> = {
  transfer: {
    label: "Transfer",
    icon: <ArrowRightLeft size={13} />,
    color: "#818cf8",
    bg: "rgba(99,102,241,0.1)",
  },
  contract: {
    label: "Contract",
    icon: <Code2 size={13} />,
    color: "#a78bfa",
    bg: "rgba(167,139,250,0.1)",
  },
  defi: {
    label: "DeFi",
    icon: <Droplets size={13} />,
    color: "#34d399",
    bg: "rgba(52,211,153,0.1)",
  },
  nft: {
    label: "NFT",
    icon: <ImageIcon size={13} />,
    color: "#fb923c",
    bg: "rgba(251,146,60,0.1)",
  },
  bridge: {
    label: "Bridge",
    icon: <Share2 size={13} />,
    color: "#38bdf8",
    bg: "rgba(56,189,248,0.1)",
  },
  approval: {
    label: "Approval",
    icon: <CheckSquare size={13} />,
    color: "#facc15",
    bg: "rgba(250,204,21,0.1)",
  },
};

function ActivityRow({ item, isLast }: { item: ActivityItem; isLast: boolean }) {
  const config = TYPE_CONFIG[item.type];

  return (
    <div className="flex items-start gap-3 group">
      {/* Timeline line */}
      <div className="flex flex-col items-center flex-shrink-0 pt-0.5">
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: config.bg, color: config.color }}
          aria-hidden="true"
        >
          {config.icon}
        </div>
        {!isLast && (
          <div
            className="w-px flex-1 mt-2 min-h-[24px]"
            style={{ background: "var(--border)" }}
          />
        )}
      </div>

      {/* Content */}
      <div className={`flex-1 pb-4 ${isLast ? "" : "border-b"}`} style={{ borderColor: "var(--border)" }}>
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
              {item.description}
            </span>
            <div className="flex items-center gap-2 mt-1">
              <span
                className="text-xs px-1.5 py-0.5 rounded font-medium"
                style={{ background: config.bg, color: config.color }}
              >
                {config.label}
              </span>
              <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                {formatRelativeTime(new Date(item.date))}
              </span>
            </div>
          </div>
          <div className="flex-shrink-0 text-right">
            <span className="text-sm font-medium tabular-nums" style={{ color: "var(--text-secondary)" }}>
              {item.value}
            </span>
            <a
              href={`https://etherscan.io/tx/${item.hash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-end gap-1 mt-1 text-xs opacity-0 group-hover:opacity-100 transition-opacity duration-150"
              style={{ color: "var(--text-muted)" }}
              aria-label={`View transaction ${item.hash} on Etherscan`}
            >
              <ExternalLink size={10} />
              <span className="font-mono">{item.hash.slice(0, 8)}…</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ActivityCard({ activity }: ActivityCardProps) {
  return (
    <div
      className="glass-card p-6"
      id="activity-card"
      role="region"
      aria-label="Transaction History"
    >
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
          Recent Activity
        </h3>
        <span className="text-xs font-medium px-2 py-1 rounded-md" style={{ background: "var(--bg-secondary)", color: "var(--text-muted)" }}>
          {activity.length} transactions
        </span>
      </div>

      {activity.length > 0 ? (
        <div className="flex flex-col">
          {activity.map((item, idx) => (
            <ActivityRow key={item.id} item={item} isLast={idx === activity.length - 1} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <div className="w-12 h-12 rounded-full mb-3 flex items-center justify-center bg-white/5 border border-white/10 text-white/40">
            <ArrowRightLeft size={20} />
          </div>
          <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>No recent activity found</p>
          <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>This wallet has not made any on-chain transactions yet.</p>
        </div>
      )}
    </div>
  );
}
