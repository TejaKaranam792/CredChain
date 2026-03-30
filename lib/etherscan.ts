/**
 * lib/etherscan.ts
 * Real on-chain data fetcher using Etherscan API (free tier).
 * Falls back gracefully to mock data if no key / rate-limited.
 */

import type { ActivityItem } from "@/types";

const ETHERSCAN_BASE = "https://api.etherscan.io/v2/api";

// ── Known DeFi Protocol Addresses (Ethereum Mainnet) ──────────────────────────
const DEFI_CONTRACTS: Record<string, { name: string; type: ActivityItem["type"] }> = {
  // Uniswap
  "0x7a250d5630b4cf539739df2c5dacb4c659f2488d": { name: "Uniswap V2 swap",     type: "defi" },
  "0xe592427a0aece92de3edee1f18e0157c05861564": { name: "Uniswap V3 swap",     type: "defi" },
  "0x68b3465833fb72a70ecdf485e0e4c7bd8665fc45": { name: "Uniswap V3 swap",     type: "defi" },
  // Aave
  "0x7d2768de32b0b80b7a3454c06bdac94a69ddc7a9": { name: "Aave V2 deposit",     type: "defi" },
  "0x87870bca3f3fd6335c3f4ce8392d69350b4fa4e2": { name: "Aave V3 supply",      type: "defi" },
  // Compound
  "0x4ddc2d193948926d02f9b1fe9e1daa0718270ed5": { name: "Compound supply",      type: "defi" },
  "0x5d3a536e4d6dbd6114cc1ead35777bab948e3643": { name: "Compound supply",      type: "defi" },
  // Curve
  "0xbebc44782c7db0a1a60cb6fe97d0b483032ff1c7": { name: "Curve liquidity",      type: "defi" },
  "0xd533a949740bb3306d119cc777fa900ba034cd52": { name: "Curve CRV lock",       type: "defi" },
  // Yearn
  "0xa354f35829ae975e850e23e9615b11da1b3dc4de": { name: "Yearn vault deposit",  type: "defi" },
  // 1inch
  "0x1111111254eeb25477b68fb85ed929f73a960582": { name: "1inch swap",           type: "defi" },
  "0x111111125421ca6dc452d289314280a0f8842a65": { name: "1inch swap",           type: "defi" },
  // Balancer
  "0xba12222222228d8ba445958a75a0704d566bf2c8": { name: "Balancer swap",        type: "defi" },
  // Lido
  "0xae7ab96520de3a18e5e111b5eaab095312d7fe84": { name: "Lido ETH stake",       type: "defi" },
  // OpenSea
  "0x00000000000000adc04c56bf30ac9d3c0aaf14dc": { name: "OpenSea purchase",     type: "nft"  },
  "0x00000000006c3852cbef3e08e8df289169ede581": { name: "OpenSea purchase",     type: "nft"  },
  // Blur
  "0x0000000000a39bb272e79075ade125fd351887ac": { name: "Blur NFT trade",       type: "nft"  },
  // Tornado Cash (suspicious)
  "0xd90e2f925da726b50c4ed8d0fb90ad053324f31b": { name: "Tornado Cash",         type: "contract" },
  "0x910cbd523d972eb0a6f4cae4618ad62622b39dbf": { name: "Tornado Cash",         type: "contract" },
  // Additional newer standard protocols
  "0x3fc91a3afd70395cd496c647d5a6cc9d4b2b7fad": { name: "Uniswap V3 Router 2",  type: "defi" },
  "0xd9e1ce17f2641f24ae83637ab66a2cca9c378b9f": { name: "SushiSwap Router",     type: "defi" },
  "0xa0c68c638235ee32657e8f720a23cec1bfc77c77": { name: "Polygon Bridge",       type: "bridge" },
  "0xce16f69375520ab01377ce7b88f5ba8c48f8d666": { name: "Arbitrum Bridge",      type: "bridge" },
  "0x99c9fc46f92e8a1c0de1b17148518ce059a4b068": { name: "Optimism Bridge",      type: "bridge" },
  "0x49048044d57e1c92a77f79988d21fa8faf74e97e": { name: "Base Bridge",          type: "bridge" },
};

const TORNADO_ADDRESSES = new Set([
  "0xd90e2f925da726b50c4ed8d0fb90ad053324f31b",
  "0x910cbd523d972eb0a6f4cae4618ad62622b39dbf",
  "0xa160cdab225685da1d56aa342ad8841c3b53f291",
]);

// ── Types ─────────────────────────────────────────────────────────────────────
interface EtherscanTx {
  blockNumber: string;
  timeStamp:   string;
  hash:        string;
  from:        string;
  to:          string;
  value:       string;
  input:       string;
  isError:     string;
  functionName?: string;
}

interface EtherscanTokenTx {
  contractAddress: string;
  tokenSymbol:     string;
  timeStamp:       string;
  hash:            string;
  from:            string;
  to:              string;
  value:           string;
}

export interface RealWalletData {
  txCount:               number;
  contractInteractions:  number;
  walletAgeInDays:       number;
  uniqueTokens:          number;
  defiProtocols:         number;
  suspiciousActivityCount: number;
  totalVolumeEth:        number;
  activity:              ActivityItem[];
  hasRealData:           boolean;
  debugInfo?:            any;
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function ethToFloat(weiStr: string): number {
  const wei = BigInt(weiStr || "0");
  return Number(wei) / 1e18;
}

function classifyTx(tx: EtherscanTx, walletAddress: string): {
  type: ActivityItem["type"];
  description: string;
} {
  const toAddr = (tx.to || "").toLowerCase();
  const isOut  = tx.from.toLowerCase() === walletAddress.toLowerCase();

  // Known protocol
  if (DEFI_CONTRACTS[toAddr]) {
    const proto = DEFI_CONTRACTS[toAddr];
    return { type: proto.type, description: proto.name };
  }

  // Simple ETH transfer (no input data)
  if (!tx.input || tx.input === "0x") {
    return {
      type: "transfer",
      description: isOut ? "ETH transfer sent" : "ETH transfer received",
    };
  }

  // ERC-20 approve signature: 0x095ea7b3
  if (tx.input.startsWith("0x095ea7b3")) {
    return { type: "approval", description: "ERC-20 token approval" };
  }

  // Parse functionName from Etherscan if available
  if (tx.functionName) {
    const fn = tx.functionName.split("(")[0].replace(/([A-Z])/g, " $1").trim();
    return { type: "contract", description: fn || "Contract interaction" };
  }

  return { type: "contract", description: "Smart contract call" };
}

async function etherscanFetch(params: Record<string, string>, apiKey: string) {
  const url = new URL(ETHERSCAN_BASE);
  Object.entries({ ...params, apikey: apiKey }).forEach(([k, v]) => url.searchParams.set(k, v));
  const res = await fetch(url.toString(), { next: { revalidate: 60 } });
  if (!res.ok) throw new Error(`Etherscan HTTP ${res.status}`);
  const json = await res.json();
  if (json.status === "0" && json.message !== "No transactions found") {
    // "No transactions" is a valid empty result, not an error
    if (json.result !== "No transactions found") {
      throw new Error(`Etherscan error: ${json.result}`);
    }
  }
  return json;
}

// ── Request Parallelizer ──────────────────────────────────────────────────────

// ── Main Fetcher ──────────────────────────────────────────────────────────────
export async function fetchRealWalletData(
  address: string,
  apiKey: string
): Promise<RealWalletData> {
  const addrLower = address.toLowerCase();

  // Fire Etherscan calls in parallel (within 5 req/sec free limit)
  const reqFirstTx = etherscanFetch({
    chainid: "1", module: "account", action: "txlist",
    address, startblock: "0", endblock: "99999999",
    page: "1", offset: "1", sort: "asc",
  }, apiKey).then(res => ({ status: "fulfilled" as const, value: res })).catch(e => ({ status: "rejected" as const, reason: e }));
  
  const reqRecentTx = etherscanFetch({
    chainid: "1", module: "account", action: "txlist",
    address, startblock: "0", endblock: "99999999",
    page: "1", offset: "50", sort: "desc",
  }, apiKey).then(res => ({ status: "fulfilled" as const, value: res })).catch(e => ({ status: "rejected" as const, reason: e }));

  const reqTokenTx = etherscanFetch({
    chainid: "1", module: "account", action: "tokentx",
    address, startblock: "0", endblock: "99999999",
    page: "1", offset: "100", sort: "desc",
  }, apiKey).then(res => ({ status: "fulfilled" as const, value: res })).catch(e => ({ status: "rejected" as const, reason: e }));

  const reqBalance = etherscanFetch({
    chainid: "1", module: "account", action: "balance",
    address, tag: "latest",
  }, apiKey).then(res => ({ status: "fulfilled" as const, value: res })).catch(e => ({ status: "rejected" as const, reason: e }));

  const [firstTxRes, recentTxRes, tokenTxRes, balanceRes] = await Promise.all([
    reqFirstTx, reqRecentTx, reqTokenTx, reqBalance
  ]);

  // ── Wallet age ──────────────────────────────────────────────────────────────
  let walletAgeInDays = 0;
  if (firstTxRes.status === "fulfilled" && Array.isArray(firstTxRes.value.result) && firstTxRes.value.result.length > 0) {
    const firstTs = parseInt(firstTxRes.value.result[0].timeStamp, 10);
    walletAgeInDays = Math.floor((Date.now() / 1000 - firstTs) / 86400);
  }

  // ── Recent transactions ─────────────────────────────────────────────────────
  let txList: EtherscanTx[] = [];
  let contractInteractions = 0;
  let defiSet = new Set<string>();
  let suspiciousCount = 0;
  let totalVolumeEth = 0;

  if (recentTxRes.status === "fulfilled" && Array.isArray(recentTxRes.value.result)) {
    txList = recentTxRes.value.result as EtherscanTx[];

    for (const tx of txList) {
      const toAddr = (tx.to || "").toLowerCase();
      totalVolumeEth += ethToFloat(tx.value);

      // Contract interaction: has non-empty input
      if (tx.input && tx.input !== "0x") contractInteractions++;

      // DeFi protocol detection
      if (DEFI_CONTRACTS[toAddr]?.type === "defi") {
        defiSet.add(toAddr);
      }

      // Suspicious: Tornado Cash
      if (TORNADO_ADDRESSES.has(toAddr)) suspiciousCount++;

      // Suspicious: failed txs (wasted gas, common in scams/bots)
      if (tx.isError === "1") suspiciousCount += 0.5;
    }
  }

  // ── Token diversity ─────────────────────────────────────────────────────────
  let uniqueTokens = 0;
  if (tokenTxRes.status === "fulfilled" && Array.isArray(tokenTxRes.value.result)) {
    const tokenTxs = tokenTxRes.value.result as EtherscanTokenTx[];
    const uniqueContracts = new Set(tokenTxs.map((t) => t.contractAddress.toLowerCase()));
    uniqueTokens = uniqueContracts.size;
  }

  // ── ETH balance contribution to volume ────────────────────────────────────
  if (balanceRes.status === "fulfilled" && typeof balanceRes.value.result === "string") {
    const ethBal = ethToFloat(balanceRes.value.result);
    totalVolumeEth += ethBal;
  }

  // ── Build activity timeline from real txs ──────────────────────────────────
  const activity: ActivityItem[] = txList.slice(0, 15).map((tx, i) => {
    const { type, description } = classifyTx(tx, address);
    const valueEth = ethToFloat(tx.value);
    return {
      id:          `${address}-${i}`,
      date:        new Date(parseInt(tx.timeStamp, 10) * 1000).toISOString(),
      type,
      description,
      value:       valueEth > 0 ? `${valueEth.toFixed(4)} ETH` : "Contract call",
      hash:        tx.hash,
    };
  });

  const hasRealData =
    firstTxRes.status === "fulfilled" ||
    recentTxRes.status === "fulfilled";

  return {
    txCount:               0, // Will be natively populated by RPC to avoid 50 pagination limit
    contractInteractions:  Math.round(contractInteractions),
    walletAgeInDays,
    uniqueTokens,
    defiProtocols:         defiSet.size,
    suspiciousActivityCount: Math.round(suspiciousCount),
    totalVolumeEth,
    activity,
    hasRealData,
    debugInfo: {
      walletInfo:  firstTxRes.status === "fulfilled" ? "ok" : firstTxRes.reason?.message || "failed",
      recentTxs:   recentTxRes.status === "fulfilled" ? "ok" : recentTxRes.reason?.message || "failed",
      tokenTxs:    tokenTxRes.status === "fulfilled" ? "ok" : tokenTxRes.reason?.message || "failed",
      balance:     balanceRes.status === "fulfilled" ? "ok" : balanceRes.reason?.message || "failed",
    }
  };
}
