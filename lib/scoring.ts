import type { AiInsights, CredentialItem } from "../types";

export interface ScoreBreakdown {
  transactions: number;
  contractInteractions: number;
  walletAge: number;
  tokenDiversity: number;
  defiActivity: number;
  trustPlatformBonus: number;
  suspiciousFlags: number;
}

export interface RawWalletData {
  txCount: number;
  contractInteractions: number;
  walletAgeInDays: number;
  uniqueTokens: number;
  defiProtocols: number;
  suspiciousActivityCount: number;
  totalVolumeEth: number;
  
  // Platform additions
  trustJobsCompleted?: number;
  trustAverageRating?: number;
  trustLoansRepaid?: number;
  trustLoansDefaulted?: number;
}

export type RiskLevel = "Low" | "Medium" | "High";

export interface ScoreResult {
  score: number;
  riskLevel: RiskLevel;
  breakdown: ScoreBreakdown;
  percentile: number;
}

/**
 * Deterministic scoring engine.
 * Total score: 0–1000 points.
 * Etherscan Base (max 700) + Platform Trust (max 300) minus penalties.
 */
export function computeScore(data: RawWalletData): ScoreResult {
  // ── Base Etherscan Components (Max 700) ──────────────────────────────────
  // Transaction activity (0–150). Assume 5000 txs is excellent.
  const txScore = Math.min(150, Math.floor((data.txCount / 5000) * 150));

  // Contract interactions (0–150). Assume 500 interactions is excellent.
  const contractScore = Math.min(150, Math.floor((data.contractInteractions / 500) * 150));

  // Wallet age (0–150): full score at 3 years (1095 days)
  const ageScore = Math.min(150, Math.floor((data.walletAgeInDays / 1095) * 150));

  // Token diversity (0–150)
  const tokenScore = Math.min(150, Math.floor((data.uniqueTokens / 30) * 150));

  // DeFi activity (0–100)
  const defiScore = Math.min(100, Math.floor((data.defiProtocols / 10) * 100));

  // ── Platform Components (Max 300) ─────────────────────────────────────────
  let trustBonus = 0;
  
  if (data.trustJobsCompleted && data.trustAverageRating) {
    // Max 200 points for jobs done well (5 jobs @ 5.0 rating = 200)
    const jobsTotal = Math.min(5, data.trustJobsCompleted);
    const ratingScale = data.trustAverageRating / 5; // e.g., 4.5/5.0
    trustBonus += Math.floor((jobsTotal / 5) * ratingScale * 200);
  }

  const repaid = data.trustLoansRepaid ?? 0;
  const defaulted = data.trustLoansDefaulted ?? 0;
  let penaltyScore = -Math.min(100, data.suspiciousActivityCount * 25);

  if (repaid > 0 || defaulted > 0) {
    const totalLoans = repaid + defaulted;
    const loanRate = repaid / totalLoans;
    
    // Max 100 points for perfect loan repayment history
    trustBonus += Math.floor(loanRate * 100);
    
    // Heavy penalization for defaulting on protocol loans
    if (loanRate < 0.8) {
      penaltyScore -= 100;
    }
  }

  trustBonus = Math.min(300, trustBonus);

  // ── Aggregate ─────────────────────────────────────────────────────────────
  const rawTotal = txScore + contractScore + ageScore + tokenScore + defiScore + trustBonus + penaltyScore;
  const score = Math.max(0, Math.min(1000, rawTotal));

  // ── Risk level ────────────────────────────────────────────────────────────
  let riskLevel: RiskLevel;
  if (score >= 750) riskLevel = "Low";
  else if (score >= 400) riskLevel = "Medium";
  else riskLevel = "High";

  // ── Percentile estimate (rough curve) ────────────────────────────────────
  const percentile = Math.min(99, Math.floor((score / 1000) * 100));

  return {
    score,
    riskLevel,
    breakdown: {
      transactions: txScore,
      contractInteractions: contractScore,
      walletAge: ageScore,
      tokenDiversity: tokenScore,
      defiActivity: defiScore,
      trustPlatformBonus: trustBonus,
      suspiciousFlags: Math.abs(penaltyScore),
    },
    percentile,
  };
}

/** Generate a deterministic seed from wallet address */
export function addressToSeed(address: string): number {
  let hash = 0;
  for (let i = 0; i < address.length; i++) {
    const char = address.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

/** Seeded pseudo-random number: returns float [0, 1) */
export function seededRandom(seed: number, offset: number = 0): number {
  const x = Math.sin(seed + offset) * 10000;
  return x - Math.floor(x);
}

/** Generate rich mock wallet data deterministically from address */
export function generateMockData(address: string): RawWalletData {
  const seed = addressToSeed(address);
  const r = (offset: number) => seededRandom(seed, offset);

  return {
    txCount: Math.floor(r(1) * 2000) + 10,
    contractInteractions: Math.floor(r(2) * 400) + 5,
    walletAgeInDays: Math.floor(r(3) * 1460) + 30,
    uniqueTokens: Math.floor(r(4) * 35) + 1,
    defiProtocols: Math.floor(r(5) * 12),
    suspiciousActivityCount: Math.floor(r(6) * 3),
    totalVolumeEth: parseFloat((r(7) * 500).toFixed(4)),
  };
}

/** Generate deterministic AI insights based on breakdown */
export function generateAiInsights(breakdown: ScoreBreakdown, riskLevel: RiskLevel): AiInsights {
  const droppedReasons: string[] = [];
  const improvementActions: string[] = [];

  // ── Dropped Reasons ───────────────────────────────────────────────────────
  if (breakdown.suspiciousFlags > 0) {
    droppedReasons.push(`High penalization due to suspicious activity flags (-${breakdown.suspiciousFlags} points).`);
  }
  if (breakdown.transactions < 30) {
    droppedReasons.push(`Low transaction frequency limits consistent on-chain reputation proof.`);
  }
  if (breakdown.walletAge < 50) {
    droppedReasons.push(`Recent wallet creation limits historical trust data.`);
  }
  if (breakdown.defiActivity < 30) {
    droppedReasons.push(`Minimal engagement with established DeFi protocols.`);
  }
  if (riskLevel === "High" && droppedReasons.length === 0) {
    droppedReasons.push(`Overall low on-chain footprint results in a high-risk classification.`);
  }

  // ── Improvement Actions ────────────────────────────────────────────────────
  if (breakdown.defiActivity < 80) {
    improvementActions.push("Provide liquidity or swap on top-tier DeFi protocols (e.g., Uniswap or Aave).");
  }
  if (breakdown.contractInteractions < 50) {
    improvementActions.push("Interact with a wider variety of verified smart contracts.");
  }
  if (breakdown.tokenDiversity < 50) {
    improvementActions.push("Diversify holdings beyond native ETH to established ERC-20s or stablecoins.");
  }
  if (breakdown.trustPlatformBonus < 100) {
    improvementActions.push("Complete more jobs or reliably repay loans on the TrustLayer platform.");
  }

  // Ensure at least one response
  if (improvementActions.length === 0) {
    improvementActions.push("Continue maintaining your excellent on-chain history!");
  }

  return { droppedReasons, improvementActions };
}

/** Generate a deterministic identity graph (Credential Passport) based on wallet address */
export function generateIdentityGraph(address: string, score: number): CredentialItem[] {
  const seed = addressToSeed(address);
  const r = (offset: number) => seededRandom(seed, offset);
  const graph: CredentialItem[] = [];

  const now = Date.now();
  const getRandomDate = (offset: number) => new Date(now - Math.floor(r(offset) * 365) * 86400000).toISOString();

  // 1. Always ENS if score > 300 (or random chance)
  if (r(10) > 0.3 || score > 500) {
    graph.push({ id: "ens", platform: "ens", username: `${address.slice(2, 8)}.eth`, verifiedAt: getRandomDate(11) });
  }

  // 2. GitHub connected
  if (r(12) > 0.4) {
    graph.push({ id: "github", platform: "github", username: `dev_${address.slice(3, 7)}`, verifiedAt: getRandomDate(13) });
  }

  // 3. Twitter verified
  if (r(14) > 0.5) {
    graph.push({ id: "twitter", platform: "twitter", username: `@web3_${address.slice(4, 9)}`, verifiedAt: getRandomDate(15) });
  }

  // 4. Coinbase KYC
  if (r(16) > 0.6 || score > 700) {
    graph.push({ id: "kyc", platform: "kyc", username: "Coinbase Verified", verifiedAt: getRandomDate(17) });
  }

  // 5. Lens Profile
  if (r(18) > 0.7) {
    graph.push({ id: "lens", platform: "lens", username: `@lens_${address.slice(2, 6)}`, verifiedAt: getRandomDate(19) });
  }

  return graph.sort((a, b) => new Date(b.verifiedAt).getTime() - new Date(a.verifiedAt).getTime());
}

