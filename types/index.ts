export interface ActivityItem {
  id: string;
  date: string; // ISO string
  type: "transfer" | "contract" | "defi" | "nft" | "bridge" | "approval";
  description: string;
  value: string;
  hash: string;
}

export interface ScoreBreakdownItem {
  label: string;
  key: string;
  score: number;
  maxScore: number;
  description: string;
}

export interface AiInsights {
  droppedReasons: string[];
  improvementActions: string[];
}

export interface CredentialItem {
  id: string;
  platform: "github" | "twitter" | "lens" | "ens" | "kyc";
  username: string;
  verifiedAt: string;
}

export interface WalletMetadata {
  firstSeen: string;
  lastActive: string;
  totalVolumeEth: string;
  chainId: number;
  chainName: string;
  isContract: boolean;
  ensName: string | null;
}

export interface TrustScoreResponse {
  address: string;
  score: number;
  riskLevel: "Low" | "Medium" | "High";
  percentile: number;
  breakdown: {
    transactions: number;
    contractInteractions: number;
    walletAge: number;
    tokenDiversity: number;
    defiActivity: number;
    trustPlatformBonus: number;
    suspiciousFlags: number;
  };
  breakdownItems: ScoreBreakdownItem[];
  activity: ActivityItem[];
  metadata: WalletMetadata;
  aiInsights: AiInsights;
  identityGraph: CredentialItem[];
  generatedAt: string;
  dataSource?: "real" | "rpc-only" | "mock";
}

export interface ScoreErrorResponse {
  error: string;
  code: string;
}
