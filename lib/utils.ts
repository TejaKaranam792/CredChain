import { type ClassValue, clsx } from "clsx";

export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}

export function shortenAddress(address: string, chars = 4): string {
  if (!address) return "";
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
}

export function formatScore(score: number): string {
  return score.toLocaleString("en-US");
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
  return `${Math.floor(diffDays / 365)} years ago`;
}

export function getRiskColor(risk: string): { text: string; bg: string; border: string; glow: string } {
  switch (risk) {
    case "Low":
      return {
        text: "text-emerald-400",
        bg: "bg-emerald-500/10",
        border: "border-emerald-500/20",
        glow: "shadow-emerald-500/20",
      };
    case "Medium":
      return {
        text: "text-amber-400",
        bg: "bg-amber-500/10",
        border: "border-amber-500/20",
        glow: "shadow-amber-500/20",
      };
    case "High":
      return {
        text: "text-red-400",
        bg: "bg-red-500/10",
        border: "border-red-500/20",
        glow: "shadow-red-500/20",
      };
    default:
      return {
        text: "text-slate-400",
        bg: "bg-slate-500/10",
        border: "border-slate-500/20",
        glow: "shadow-slate-500/20",
      };
  }
}

export function getScoreColor(score: number): string {
  if (score >= 700) return "#10b981"; // emerald-500
  if (score >= 400) return "#f59e0b"; // amber-500
  return "#ef4444"; // red-500
}

export function getScoreGradient(score: number): string {
  if (score >= 700) return "from-emerald-500 to-teal-400";
  if (score >= 400) return "from-amber-500 to-orange-400";
  return "from-red-500 to-rose-400";
}
