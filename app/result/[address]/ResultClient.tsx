"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { ChevronLeft, RefreshCw, ExternalLink, Copy, Check, Wifi, WifiOff } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { ScoreCard } from "@/components/ScoreCard";
import { BreakdownCard } from "@/components/BreakdownCard";
import { ActivityCard } from "@/components/ActivityCard";
import { SearchBar } from "@/components/SearchBar";
import { RiskBadge } from "@/components/RiskBadge";
import { AILayerCard } from "@/components/AILayerCard";
import { HybridIdentityCard } from "@/components/HybridIdentityCard";
import type { TrustScoreResponse } from "@/types";
import { formatDate } from "@/lib/utils";

interface ResultClientProps {
  address: string;
}

type Status = "loading" | "success" | "error";

export function ResultClient({ address }: ResultClientProps) {
  const [status, setStatus] = useState<Status>("loading");
  const [data, setData] = useState<TrustScoreResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [copied, setCopied] = useState(false);

  const fetchScore = useCallback(async () => {
    setStatus("loading");
    setData(null);
    setErrorMsg("");
    try {
      const res = await fetch("/api/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address }),
      });
      const json = await res.json();

      if (!res.ok) {
        setErrorMsg(json.error ?? "Something went wrong.");
        setStatus("error");
        return;
      }
      setData(json as TrustScoreResponse);
      setStatus("success");
    } catch {
      setErrorMsg("Network error. Please check your connection and try again.");
      setStatus("error");
    }
  }, [address]);

  useEffect(() => {
    fetchScore();
  }, [fetchScore]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen hero-bg" id="result-page">
      <Navbar />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-24 pb-16">
        {/* Breadcrumb */}
        <div className="flex items-center gap-3 mb-6 animate-fade-in-up">
          <Link
            href="/"
            id="back-to-home-btn"
            className="flex items-center gap-1.5 text-sm font-medium transition-colors duration-150"
            style={{ color: "var(--text-muted)" }}
          >
            <ChevronLeft size={16} />
            <span>Back</span>
          </Link>
          <span style={{ color: "var(--border)" }}>/</span>
          <span className="text-sm font-mono truncate max-w-[200px] sm:max-w-none" style={{ color: "var(--text-secondary)" }}>
            {address}
          </span>
        </div>

        {/* ── Loading State ──────────────────────────────────────────────── */}
        {status === "loading" && (
          <div className="flex flex-col items-center justify-center py-24 gap-6 animate-fade-in-up" id="loading-state">
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 rounded-full border-2 border-brand-600/20" />
              <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-brand-500 animate-spin" />
            </div>
            <div className="text-center">
              <p className="text-base font-semibold mb-1" style={{ color: "var(--text-primary)" }}>
                Analyzing wallet…
              </p>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                Fetching on-chain data from Ethereum
              </p>
            </div>
            {/* Skeleton cards */}
            <div className="w-full max-w-3xl grid gap-4">
              <div className="skeleton h-48 rounded-2xl" />
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="skeleton h-64 rounded-2xl" />
                <div className="skeleton h-64 rounded-2xl" />
              </div>
            </div>
          </div>
        )}

        {/* ── Error State ─────────────────────────────────────────────────── */}
        {status === "error" && (
          <div className="flex flex-col items-center justify-center py-24 gap-6 animate-fade-in-up" id="error-state">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl"
              style={{ background: "rgba(239,68,68,0.1)" }}
              aria-hidden="true"
            >
              ⚠️
            </div>
            <div className="text-center max-w-sm">
              <p className="text-base font-semibold mb-2" style={{ color: "var(--text-primary)" }}>
                Could not load score
              </p>
              <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>
                {errorMsg}
              </p>
              <button
                id="retry-btn"
                onClick={fetchScore}
                className="flex items-center gap-2 mx-auto px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold transition-colors duration-200"
              >
                <RefreshCw size={14} />
                Retry
              </button>
            </div>
            <div className="w-full max-w-xl">
              <SearchBar />
            </div>
          </div>
        )}

        {/* ── Success State ───────────────────────────────────────────────── */}
        {status === "success" && data && (
          <div className="flex flex-col gap-6 animate-fade-in-up">
            {/* Address header */}
            <div
              className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 rounded-2xl border"
              style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
              id="address-header"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-9 h-9 rounded-xl flex-shrink-0 flex items-center justify-center text-sm font-mono font-bold"
                  style={{ background: "rgba(99,102,241,0.15)", color: "#818cf8" }}
                  aria-hidden="true"
                >
                  {address.slice(2, 4).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-xs mb-0.5" style={{ color: "var(--text-muted)" }}>Wallet Address</p>
                  <p className="font-mono text-sm break-all" style={{ color: "var(--text-primary)" }}>
                    {address}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {/* Data source badge */}
                {data.dataSource === "real" ? (
                  <span
                    id="data-source-badge-live"
                    className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full border"
                    style={{ background: "rgba(16,185,129,0.1)", borderColor: "rgba(16,185,129,0.25)", color: "#10b981" }}
                    title="Score computed from live Etherscan on-chain data"
                  >
                    <Wifi size={10} />
                    Live Data
                  </span>
                ) : (
                  <span
                    id="data-source-badge-mock"
                    className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full border"
                    style={{ background: "rgba(245,158,11,0.1)", borderColor: "rgba(245,158,11,0.25)", color: "#f59e0b" }}
                    title="Add ETHERSCAN_API_KEY in .env.local for live on-chain data"
                  >
                    <WifiOff size={10} />
                    Demo Data
                  </span>
                )}
                <RiskBadge riskLevel={data.riskLevel} size="md" />
                <button
                  id="copy-address-btn"
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all duration-150"
                  style={{
                    background: "var(--bg-secondary)",
                    borderColor: "var(--border)",
                    color: "var(--text-secondary)",
                  }}
                  aria-label="Copy wallet address"
                >
                  {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                  {copied ? "Copied!" : "Copy"}
                </button>
                <a
                  href={`https://etherscan.io/address/${address}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  id="etherscan-link"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all duration-150"
                  style={{
                    background: "var(--bg-secondary)",
                    borderColor: "var(--border)",
                    color: "var(--text-secondary)",
                  }}
                  aria-label="View on Etherscan"
                >
                  <ExternalLink size={12} />
                  Etherscan
                </a>
              </div>
            </div>

            {/* Score card */}
            <ScoreCard data={data} />

            {/* AI Insights - NEW AI LAYER */}
            <AILayerCard insights={data.aiInsights} />

            {/* Breakdown + Identity Graph */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <BreakdownCard items={data.breakdownItems} />
              </div>
              <div className="flex flex-col gap-6">
                <HybridIdentityCard credentials={data.identityGraph} address={address} />
                <MetadataCard data={data} />
              </div>
            </div>

            {/* Activity */}
            <ActivityCard activity={data.activity} />

            {/* Search again */}
            <div
              className="rounded-2xl border p-6"
              style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
              id="search-again-section"
            >
              <h3 className="text-sm font-semibold mb-3" style={{ color: "var(--text-primary)" }}>
                Check another wallet
              </h3>
              <SearchBar size="sm" />
            </div>

            {/* Footer note */}
            <p className="text-center text-xs" style={{ color: "var(--text-muted)" }}>
              Score generated {data.generatedAt ? formatDate(new Date(data.generatedAt)) : "just now"}
              {" "}&bull;{" "}
              {data.dataSource === "real" ? "Live on-chain data via Etherscan" : "Demo data — add ETHERSCAN_API_KEY for live results"}
              {" "}&bull;{" "}Not financial advice
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function MetadataCard({ data }: { data: TrustScoreResponse }) {
  const meta = data.metadata;
  const rows = [
    { label: "First Seen", value: formatDate(new Date(meta.firstSeen)) },
    { label: "Last Active", value: formatDate(new Date(meta.lastActive)) },
    { label: "Total Volume", value: `${parseFloat(meta.totalVolumeEth).toFixed(2)} ETH` },
    { label: "Network", value: meta.chainName },
    { label: "Account Type", value: meta.isContract ? "Smart Contract" : "EOA (Wallet)" },
  ];

  return (
    <div
      className="glass-card p-6"
      id="metadata-card"
      role="region"
      aria-label="Wallet Metadata"
    >
      <h3 className="text-base font-semibold mb-4" style={{ color: "var(--text-primary)" }}>
        Wallet Details
      </h3>
      <div className="flex flex-col gap-3">
        {rows.map((r) => (
          <div key={r.label} className="flex justify-between items-center">
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>{r.label}</span>
            <span className="text-xs font-medium" style={{ color: "var(--text-secondary)" }}>{r.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
