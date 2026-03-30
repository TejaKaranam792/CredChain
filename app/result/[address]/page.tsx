import type { Metadata } from "next";
import { ResultClient } from "./ResultClient";

interface Props {
  params: Promise<{ address: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { address } = await params;
  const short = `${address.slice(0, 6)}...${address.slice(-4)}`;
  return {
    title: `${short} Trust Score — TrustLayer`,
    description: `View the on-chain trust score and reputation analysis for Ethereum wallet ${address} on TrustLayer.`,
  };
}

export default async function ResultPage({ params }: Props) {
  const { address } = await params;
  return <ResultClient address={address} />;
}
