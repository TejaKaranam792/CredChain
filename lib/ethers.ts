import { ethers } from "ethers";

export interface OnChainData {
  txCount: number;
  walletAgeInDays: number;
  totalVolumeEth: number;
  isContract: boolean;
}

export interface TrustRegistryData {
  jobsCompleted: number;
  averageRating: number;
  loansRepaid: number;
  loansDefaulted: number;
  lastUpdated: number;
}

const PUBLIC_RPC_URLS = [
  "https://cloudflare-eth.com",
  "https://rpc.ankr.com/eth",
  "https://eth.merkle.io",
];

let cachedProvider: ethers.JsonRpcProvider | null = null;
let lastUsedRpc: string | null = null;

export function getProvider(): ethers.JsonRpcProvider {
  const rpcUrl = process.env.NEXT_PUBLIC_RPC_URL || PUBLIC_RPC_URLS[0];
  
  if (!cachedProvider || lastUsedRpc !== rpcUrl) {
    try {
      // In Ethers v6, passing the chainId directly skips the "eth_chainId" detection probe.
      // This solves the "failed to detect network" error when the RPC is slow or rate-limited.
      cachedProvider = new ethers.JsonRpcProvider(rpcUrl, 1, {
        staticNetwork: true
      });
      lastUsedRpc = rpcUrl;
    } catch (error) {
      console.warn(`[ethers] Failed to initialize Mainnet provider for ${rpcUrl}. Falling back.`, error);
      cachedProvider = new ethers.JsonRpcProvider(PUBLIC_RPC_URLS[0], 1, {
        staticNetwork: true
      });
      lastUsedRpc = PUBLIC_RPC_URLS[0];
    }
  }
  return cachedProvider;
}

export function isValidAddress(address: string): boolean {
  try {
    ethers.getAddress(address);
    return true;
  } catch {
    return false;
  }
}

export function checksumAddress(address: string): string {
  try {
    return ethers.getAddress(address);
  } catch {
    return address;
  }
}

export async function getTxCount(address: string): Promise<number> {
  const provider = getProvider();
  const count = await provider.getTransactionCount(address);
  return count;
}

export async function checkIsContract(address: string): Promise<boolean> {
  const provider = getProvider();
  const code = await provider.getCode(address);
  return code !== "0x";
}

export async function getBlock(blockNumber: number | string) {
  const provider = getProvider();
  return provider.getBlock(blockNumber);
}

export async function fetchOnChainData(address: string): Promise<OnChainData | null> {
  try {
    const provider = getProvider();

    const [txCount, isContract] = await Promise.all([
      provider.getTransactionCount(address),
      checkIsContract(address),
    ]);

    return {
      txCount,
      walletAgeInDays: 0, // tx history requires Etherscan API; handled in API route
      totalVolumeEth: 0,
      isContract,
    };
  } catch {
    return null;
  }
}

// ── TrustRegistry Integration ───────────────────────────────────────────────

const TRUST_REGISTRY_ABI = [
  "function getRecord(address wallet) external view returns (uint256 jobsCompleted, uint256 totalRating, uint256 ratingCount, uint256 loansRepaid, uint256 loansDefaulted, uint256 lastUpdated)",
  "function getAverageRating(address wallet) external view returns (uint256)"
];

let registryProvider: ethers.JsonRpcProvider | null = null;

function getRegistryProvider(): ethers.JsonRpcProvider {
  const customRpc = process.env.NEXT_PUBLIC_TRUST_REGISTRY_RPC;
  if (customRpc) {
    if (!registryProvider) {
      try {
        // Explicitly set Sepolia (chainId: 11155111) to skip detection probe.
        registryProvider = new ethers.JsonRpcProvider(customRpc, 11155111, {
          staticNetwork: true
        });
      } catch (error) {
        console.warn(`[ethers] Registry RPC ${customRpc} failed. Falling back to default.`, error);
        return getProvider();
      }
    }
    return registryProvider;
  }
  return getProvider();
}

export async function fetchTrustRegistryData(address: string): Promise<TrustRegistryData | null> {
  const registryAddress = process.env.NEXT_PUBLIC_TRUST_REGISTRY_ADDRESS;
  if (!registryAddress) return null;

  try {
    const provider = getRegistryProvider();
    const contract = new ethers.Contract(registryAddress, TRUST_REGISTRY_ABI, provider);
    
    // Call getRecord and getAverageRating concurrently
    const [record, avgRating] = await Promise.all([
      contract.getRecord(address),
      contract.getAverageRating(address).catch(() => BigInt(0))
    ]);

    return {
      jobsCompleted: Number(record.jobsCompleted),
      averageRating: Number(avgRating) / 100, // Scales 450 to 4.5
      loansRepaid: Number(record.loansRepaid),
      loansDefaulted: Number(record.loansDefaulted),
      lastUpdated: Number(record.lastUpdated),
    };
  } catch (error) {
    console.warn("Error fetching TrustRegistry data:", error);
    return null;
  }
}
