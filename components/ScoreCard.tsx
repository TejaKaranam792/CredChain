"use client";

import { useEffect, useRef, useState } from "react";
import { shortenAddress, getScoreColor, getScoreGradient } from "@/lib/utils";
import type { TrustScoreResponse } from "@/types";
import { RiskBadge } from "./RiskBadge";

interface ScoreCardProps {
  data: TrustScoreResponse;
}

const CIRCUMFERENCE = 2 * Math.PI * 54; // r=54

export function ScoreCard({ data }: ScoreCardProps) {
  const [displayScore, setDisplayScore] = useState(0);
  const [ringProgress, setRingProgress] = useState(0);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    const targetScore = data.score;
    const targetProgress = (data.score / 1000) * CIRCUMFERENCE;
    const duration = 1600;
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);

      setDisplayScore(Math.floor(eased * targetScore));
      setRingProgress(eased * targetProgress);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      }
    };

    animationRef.current = requestAnimationFrame(animate);
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [data.score]);

  const scoreColor = getScoreColor(data.score);
  const scoreGradient = getScoreGradient(data.score);
  const strokeDashoffset = CIRCUMFERENCE - ringProgress;

  const getRiskGradientClass = () => {
    if (data.score >= 700) return "gradient-text-score-low";
    if (data.score >= 400) return "gradient-text-score-mid";
    return "gradient-text-score-high";
  };

  return (
    <div
      className="glass-card p-8 animate-scale-in"
      id="score-card"
      role="region"
      aria-label="Trust Score Overview"
    >
      <div className="flex flex-col lg:flex-row items-center gap-8">
        {/* Score Ring */}
        <div className="relative flex-shrink-0">
          <svg
            width="140"
            height="140"
            viewBox="0 0 140 140"
            className="-rotate-90"
            aria-hidden="true"
          >
            {/* Background ring */}
            <circle
              cx="70"
              cy="70"
              r="54"
              fill="none"
              stroke="var(--score-ring-bg)"
              strokeWidth="10"
            />
            {/* Progress ring */}
            <circle
              cx="70"
              cy="70"
              r="54"
              fill="none"
              stroke={scoreColor}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={strokeDashoffset}
              className="score-ring-progress"
              style={{ filter: `drop-shadow(0 0 8px ${scoreColor}60)` }}
            />
          </svg>

          {/* Center score */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span
              className={`text-4xl font-black tabular-nums ${getRiskGradientClass()}`}
              aria-label={`Trust score ${data.score} out of 1000`}
            >
              {displayScore.toLocaleString()}
            </span>
            <span className="text-xs font-medium mt-0.5" style={{ color: "var(--text-muted)" }}>
              / 1000
            </span>
          </div>
        </div>

        {/* Info section */}
        <div className="flex-1 text-center lg:text-left">
          {/* Address */}
          <div className="flex items-center justify-center lg:justify-start gap-2 mb-3">
            <span
              className="font-mono text-sm px-3 py-1.5 rounded-lg border"
              style={{
                background: "var(--bg-secondary)",
                borderColor: "var(--border)",
                color: "var(--text-secondary)",
              }}
              title={data.address}
            >
              {shortenAddress(data.address, 6)}
            </span>
            <RiskBadge riskLevel={data.riskLevel} />
          </div>

          {/* Score label */}
          <h2 className="text-2xl font-bold mb-1" style={{ color: "var(--text-primary)" }}>
            Trust Score
          </h2>
          <p className="text-sm mb-4" style={{ color: "var(--text-secondary)" }}>
            Based on on-chain activity analysis &bull; Ethereum Mainnet
          </p>

          {/* Stats row */}
          <div className="flex flex-wrap justify-center lg:justify-start gap-4">
            <StatPill label="Percentile" value={`Top ${100 - data.percentile}%`} />
            <StatPill label="Risk Level" value={data.riskLevel} colorClass={
              data.riskLevel === "Low" ? "text-emerald-400" :
              data.riskLevel === "Medium" ? "text-amber-400" : "text-red-400"
            } />
            <StatPill label="Chain" value={data.metadata.chainName.split(" ")[0]} />
            <StatPill label="Volume" value={`${parseFloat(data.metadata.totalVolumeEth).toFixed(2)} ETH`} />
          </div>
        </div>
      </div>

      {/* Score bar */}
      <div className="mt-6 pt-6 border-t" style={{ borderColor: "var(--border)" }}>
        <div className="flex justify-between text-xs mb-2" style={{ color: "var(--text-muted)" }}>
          <span>0 — High Risk</span>
          <span className="font-medium" style={{ color: scoreColor }}>Score: {data.score}</span>
          <span>1000 — Low Risk</span>
        </div>
        <div className="breakdown-bar">
          <div
            className={`breakdown-bar-fill bg-gradient-to-r ${scoreGradient}`}
            style={{ width: `${(data.score / 1000) * 100}%` }}
            role="progressbar"
            aria-valuenow={data.score}
            aria-valuemin={0}
            aria-valuemax={1000}
          />
        </div>
      </div>
    </div>
  );
}

function StatPill({
  label,
  value,
  colorClass,
}: {
  label: string;
  value: string;
  colorClass?: string;
}) {
  return (
    <div
      className="flex flex-col items-center lg:items-start px-3 py-2 rounded-lg border min-w-[80px]"
      style={{ background: "var(--bg-secondary)", borderColor: "var(--border)" }}
    >
      <span className="text-xs" style={{ color: "var(--text-muted)" }}>{label}</span>
      <span className={`text-sm font-semibold mt-0.5 ${colorClass ?? ""}`} style={!colorClass ? { color: "var(--text-primary)" } : {}}>
        {value}
      </span>
    </div>
  );
}
