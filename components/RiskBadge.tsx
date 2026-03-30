"use client";

import { AlertTriangle, CheckCircle, XCircle } from "lucide-react";
import type { TrustScoreResponse } from "@/types";
import { getRiskColor } from "@/lib/utils";

interface RiskBadgeProps {
  riskLevel: TrustScoreResponse["riskLevel"];
  showIcon?: boolean;
  size?: "sm" | "md" | "lg";
}

const RISK_ICONS = {
  Low: CheckCircle,
  Medium: AlertTriangle,
  High: XCircle,
};

export function RiskBadge({ riskLevel, showIcon = true, size = "sm" }: RiskBadgeProps) {
  const colors = getRiskColor(riskLevel);
  const Icon = RISK_ICONS[riskLevel];

  const sizeClasses = {
    sm: "text-xs px-2.5 py-1 gap-1.5",
    md: "text-sm px-3 py-1.5 gap-2",
    lg: "text-base px-4 py-2 gap-2.5",
  };

  const iconSizes = { sm: 12, md: 14, lg: 16 };

  return (
    <span
      className={`inline-flex items-center font-semibold rounded-full border ${sizeClasses[size]} ${colors.text} ${colors.bg} ${colors.border}`}
      role="status"
      aria-label={`Risk level: ${riskLevel}`}
      id={`risk-badge-${riskLevel.toLowerCase()}`}
    >
      {showIcon && <Icon size={iconSizes[size]} aria-hidden="true" />}
      {riskLevel} Risk
    </span>
  );
}
