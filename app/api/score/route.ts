import { NextRequest, NextResponse } from "next/server";
import { isValidAddress, checksumAddress } from "@/lib/ethers";
import { computeScore, generateMockData, addressToSeed, seededRandom, generateAiInsights, generateIdentityGraph, type RawWalletData } from "@/lib/scoring";
import { fetchRealWalletData } from "@/lib/etherscan";
import { getTxCount, fetchTrustRegistryData } from "@/lib/ethers";
import type {
  TrustScoreResponse,
  ScoreErrorResponse,
  ActivityItem,
  ScoreBreakdownItem,
  WalletMetadata,
} from "@/types";

// ── Mock activity fallback ────────────────────────────────────────────────────
const ACTIVITY_TYPES: ActivityItem["type"][] = [
  "transfer", "contract", "defi", "nft", "bridge", "approval",
];
const ACTIVITY_DESCRIPTIONS: Record<ActivityItem["type"], string[]> = {
  transfer: ["ETH transfer", "USDC transfer", "USDT transfer", "DAI transfer"],
  contract: ["Contract deployment", "Contract interaction", "Proxy upgrade", "Multisig execution"],
  defi:     ["Uniswap swap", "Aave deposit", "Compound borrow", "Curve liquidity", "Yearn yield"],
  nft:      ["NFT purchase", "NFT sale", "NFT mint", "NFT transfer"],
  bridge:   ["Bridge to Polygon", "Bridge to Arbitrum", "Bridge to Optimism", "Bridge to Base"],
  approval: ["ERC-20 approval", "NFT approval", "Permit signature", "Token allowance"],
};

function generateMockActivity(address: string, count = 12): ActivityItem[] {
  const seed = addressToSeed(address);
  const now  = Date.now();
  return Array.from({ length: count }, (_, i) => {
    const r    = (o: number) => seededRandom(seed, i * 100 + o);
    const type = ACTIVITY_TYPES[Math.floor(r(1) * ACTIVITY_TYPES.length)];
    const desc = ACTIVITY_DESCRIPTIONS[type][Math.floor(r(2) * ACTIVITY_DESCRIPTIONS[type].length)];
    const date = new Date(now - Math.floor(r(3) * 180) * 86400000);
    const val  = r(4) > 0.5 ? `${(r(5) * 10).toFixed(4)} ETH` : `${Math.floor(r(6) * 10000)} USDC`;
    const hash = "0x" + Array.from({ length: 64 }, (_, j) => Math.floor(r(7 + j) * 16).toString(16)).join("");
    return { id: `${address}-${i}`, date: date.toISOString(), type, description: desc, value: val, hash: hash.slice(0, 66) };
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

function generateMetadata(
  address: string,
  walletAgeInDays: number,
  totalVolumeEth: number
): WalletMetadata {
  const now          = Date.now();
  const firstSeen    = new Date(now - walletAgeInDays * 86400000);
  const seed         = addressToSeed(address);
  const daysAgoLast  = Math.floor(seededRandom(seed, 99) * 30);
  return {
    firstSeen:      firstSeen.toISOString(),
    lastActive:     new Date(now - daysAgoLast * 86400000).toISOString(),
    totalVolumeEth: totalVolumeEth.toFixed(4),
    chainId:        1,
    chainName:      "Ethereum Mainnet",
    isContract:     false,
    ensName:        null,
  };
}

function buildBreakdownItems(breakdown: TrustScoreResponse["breakdown"]): ScoreBreakdownItem[] {
  return [
    { label: "Transaction Activity",  key: "transactions",         score: breakdown.transactions,        maxScore: 150, description: "Volume and frequency of on-chain transactions" },
    { label: "Contract Interactions", key: "contractInteractions", score: breakdown.contractInteractions, maxScore: 150, description: "Number of unique smart contract calls" },
    { label: "Wallet Longevity",      key: "walletAge",            score: breakdown.walletAge,            maxScore: 150, description: "How long the wallet has been active on-chain" },
    { label: "Token Diversity",       key: "tokenDiversity",       score: breakdown.tokenDiversity,       maxScore: 150, description: "Range of ERC-20 tokens held or transacted" },
    { label: "DeFi Participation",    key: "defiActivity",         score: breakdown.defiActivity,         maxScore: 100, description: "Activity across DeFi protocols (Uniswap, Aave, etc.)" },
    { label: "TrustLayer History",    key: "trustPlatformBonus",   score: breakdown.trustPlatformBonus,   maxScore: 300, description: "Bonus for jobs and loans on TrustLayer" },
    { label: "Risk Flags",            key: "suspiciousFlags",      score: breakdown.suspiciousFlags,      maxScore: 100, description: "Penalties for suspicious or anomalous activity" },
  ];
}

// ── Route Handler ─────────────────────────────────────────────────────────────
export async function POST(
  req: NextRequest
): Promise<NextResponse<TrustScoreResponse | ScoreErrorResponse>> {
  try {
    const body       = await req.json();
    const rawAddress = (body?.address ?? "").trim();

    if (!rawAddress) {
      return NextResponse.json({ error: "A wallet address is required.", code: "MISSING_ADDRESS" }, { status: 400 });
    }
    if (!isValidAddress(rawAddress)) {
      return NextResponse.json({ error: "Invalid Ethereum wallet address.", code: "INVALID_ADDRESS" }, { status: 422 });
    }

    const address  = checksumAddress(rawAddress);
    const apiKey   = process.env.ETHERSCAN_API_KEY ?? "";
    const hasKey   = apiKey.length > 4 && apiKey !== "your_etherscan_api_key_here";

    console.log("=== API DEBUG ===");
    console.log("1. Raw process.env.ETHERSCAN_API_KEY:", process.env.ETHERSCAN_API_KEY);
    console.log("2. Evaluated hasKey:", hasKey);

    // ── 1. Initialize Baseline with RPC & TrustLayer Data ───────────────────
    const [rpcTxCount, trustData] = await Promise.all([
      getTxCount(address).catch(() => 0),
      fetchTrustRegistryData(address).catch(() => null)
    ]);

    let rawData: RawWalletData = {
      txCount: rpcTxCount,
      contractInteractions: 0,
      walletAgeInDays: 0,
      uniqueTokens: 0,
      defiProtocols: 0,
      suspiciousActivityCount: 0,
      totalVolumeEth: 0,
      trustJobsCompleted: trustData?.jobsCompleted,
      trustAverageRating: trustData?.averageRating,
      trustLoansRepaid: trustData?.loansRepaid,
      trustLoansDefaulted: trustData?.loansDefaulted,
    };

    let realActivity: ActivityItem[] | null = null;
    let dataSource: "real" | "rpc-only" | "mock" = "rpc-only";
    let fetchDebugInfo: any = null;

    if (hasKey) {
      try {
        const real = await fetchRealWalletData(address, apiKey);
        fetchDebugInfo = real.debugInfo;
        
        if (real.hasRealData) {
          rawData = {
            ...rawData,
            txCount:                Math.max(real.txCount, rawData.txCount), // RPC txCount is usually higher b/c Etherscan maxes at 50
            contractInteractions:   real.contractInteractions,
            walletAgeInDays:        real.walletAgeInDays,
            uniqueTokens:           real.uniqueTokens,
            defiProtocols:          real.defiProtocols,
            suspiciousActivityCount: real.suspiciousActivityCount,
            totalVolumeEth:         real.totalVolumeEth,
          };
          realActivity = real.activity.length > 0 ? real.activity : null;
          dataSource   = "real";
        }
      } catch (e) {
        console.warn("[/api/score] Etherscan fetch failed, using rpc-only fallback:", e);
      }
    }

    // Fallback to mock if ABSOLUTELY necessary (no Etherscan AND no RPC data)
    if (dataSource === "rpc-only" && rawData.txCount === 0 && (!trustData || trustData.jobsCompleted === 0)) {
       // Optional: Could revert to mock for demo purposes if nothing is there.
       // However, we'll just score them correctly (0 Etherscan score, 0 Trust Score).
       // Real users will just get low scores. But to keep demo alive without API keys:
       const mock = generateMockData(address);
       rawData = { ...mock, ...trustData }; // Keep trustData if exists
       dataSource = "mock";
    }

    // ── 3. Score ───────────────────────────────────────────────────────────
    const scoreResult     = computeScore(rawData);
    const aiInsights      = generateAiInsights(scoreResult.breakdown, scoreResult.riskLevel);
    const identityGraph   = generateIdentityGraph(address, scoreResult.score);
    
    // If mock, generate fake activity. If rpc-only, empty activity.
    const activity        = dataSource === "real" ? (realActivity ?? []) : (dataSource === "mock" ? generateMockActivity(address, 15) : []);
    const metadata        = generateMetadata(address, rawData.walletAgeInDays, rawData.totalVolumeEth);
    const breakdownItems  = buildBreakdownItems(scoreResult.breakdown);

    const response = {
      address,
      score:          scoreResult.score,
      riskLevel:      scoreResult.riskLevel,
      percentile:     scoreResult.percentile,
      breakdown:      scoreResult.breakdown,
      breakdownItems,
      activity,
      metadata,
      aiInsights,
      identityGraph,
      generatedAt:    new Date().toISOString(),
      dataSource,     // "real" | "rpc-only" | "mock"
      debug: {
        hasKey,
        keyLength: apiKey.length,
        keyPrefix: apiKey.substring(0, 4),
        realDataStatus: hasKey ? (fetchDebugInfo ? "Success" : "Failed") : "Skipped",
      }
    };

    return NextResponse.json(response as TrustScoreResponse, { status: 200 });
  } catch (err) {
    console.error("[/api/score] Error:", err);
    return NextResponse.json({ error: "Internal server error.", code: "INTERNAL_ERROR" }, { status: 500 });
  }
}

export async function GET(): Promise<NextResponse> {
  return NextResponse.json({
    status: "ok",
    version: "1.0.0",
    endpoint: "POST /api/score",
    note: "Set ETHERSCAN_API_KEY in .env.local for real on-chain data",
  });
}
