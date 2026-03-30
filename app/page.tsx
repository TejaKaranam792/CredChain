import { Navbar } from "@/components/Navbar";
import { SearchBar } from "@/components/SearchBar";
import { Shield, Zap, Eye, Lock } from "lucide-react";

const FEATURES = [
  {
    icon: <Zap size={20} />,
    title: "Instant Results",
    description: "Get a full trust score report in under 3 seconds. No login, no wallet connect required.",
    color: "#818cf8",
    bg: "rgba(99,102,241,0.08)",
  },
  {
    icon: <Eye size={20} />,
    title: "On-Chain Verified",
    description: "Every data point is sourced directly from Ethereum — fully transparent and tamper-proof.",
    color: "#34d399",
    bg: "rgba(52,211,153,0.08)",
  },
  {
    icon: <Lock size={20} />,
    title: "Privacy First",
    description: "We read public blockchain data only. No personal info collected. No KYC required.",
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.08)",
  },
  {
    icon: <Shield size={20} />,
    title: "Risk Intelligence",
    description: "Detect suspicious activity, rug patterns, and anomalies with our behavioral scoring engine.",
    color: "#fb923c",
    bg: "rgba(251,146,60,0.08)",
  },
];

const DEMO_ADDRESSES = [
  { label: "Vitalik.eth", address: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045" },
  { label: "Binance 14", address: "0x28C6c06298d514Db089934071355E5743bf21d60" },
  { label: "dYdX Treasury", address: "0xDa3bD1fE77ba7F70F6f89a460D4Fb24Ef0D8C64" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen hero-bg relative overflow-x-hidden" id="landing-page">
      {/* Ambient orbs */}
      <div
        className="ambient-orb w-96 h-96 -top-20 left-1/2 -translate-x-1/2 opacity-20"
        style={{ background: "radial-gradient(circle, #6366f1, transparent)" }}
        aria-hidden="true"
      />
      <div
        className="ambient-orb w-64 h-64 top-60 right-0 opacity-10"
        style={{ background: "radial-gradient(circle, #a78bfa, transparent)" }}
        aria-hidden="true"
      />

      <Navbar />

      {/* ── Hero Section ─────────────────────────────────────────────────── */}
      <main className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 sm:px-6 pt-20 pb-12">
        <div className="w-full max-w-2xl mx-auto text-center animate-fade-in-up">
          {/* Badge */}
          <div
            className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full border mb-6"
            style={{
              background: "rgba(99,102,241,0.08)",
              borderColor: "rgba(99,102,241,0.25)",
              color: "#818cf8",
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse" aria-hidden="true" />
            Live on Ethereum Mainnet
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight mb-4">
            <span style={{ color: "var(--text-primary)" }}>CIBIL Score</span>
            <br />
            <span className="gradient-text">for Web3 Wallets</span>
          </h1>

          {/* Subtext */}
          <p
            className="text-base sm:text-lg mb-10 max-w-lg mx-auto leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            Instantly analyze any Ethereum wallet&apos;s trust score. Powered by
            on-chain behavioral data — no login required.
          </p>

          {/* Search */}
          <div className="w-full mb-4">
            <SearchBar size="lg" />
          </div>

          {/* Demo addresses */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
              Try:
            </span>
            {DEMO_ADDRESSES.map((d) => (
              <a
                key={d.address}
                href={`/result/${d.address}`}
                id={`demo-${d.label.toLowerCase().replace(/\s+/g, "-")}`}
                className="text-xs font-medium px-2.5 py-1 rounded-md border transition-all duration-150 hover:border-brand-500/40"
                style={{
                  background: "var(--bg-card)",
                  borderColor: "var(--border)",
                  color: "var(--text-secondary)",
                }}
              >
                {d.label}
              </a>
            ))}
          </div>
        </div>

        {/* ── Features Grid ──────────────────────────────────────────────── */}
        <div className="w-full max-w-4xl mx-auto mt-20 px-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURES.map((f, i) => (
              <div
                key={f.title}
                className="glass-card p-5 animate-fade-in-up"
                style={{ animationDelay: `${i * 80}ms` }}
                id={`feature-card-${i}`}
              >
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center mb-3"
                  style={{ background: f.bg, color: f.color }}
                  aria-hidden="true"
                >
                  {f.icon}
                </div>
                <h3 className="text-sm font-semibold mb-1.5" style={{ color: "var(--text-primary)" }}>
                  {f.title}
                </h3>
                <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                  {f.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Stat bar ──────────────────────────────────────────────────── */}
        <div
          className="w-full max-w-2xl mx-auto mt-12 rounded-2xl border p-6"
          style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
        >
          <div className="grid grid-cols-3 divide-x" style={{ borderColor: "var(--border)" }}>
            <StatItem value="2M+" label="Wallets Analyzed" />
            <StatItem value="1000" label="Max Trust Score" />
            <StatItem value="< 3s" label="Analysis Time" />
          </div>
        </div>
      </main>

      {/* ── Footer ─────────────────────────────────────────────────────── */}
      <footer
        className="relative z-10 border-t py-6 text-center text-xs"
        style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}
      >
        <p>
          © 2024 TrustLayer &mdash; The reputation layer for Web3.
          <span className="mx-2 opacity-30">|</span>
          Not financial advice. Data sourced from public blockchain.
        </p>
      </footer>
    </div>
  );
}

function StatItem({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col items-center px-4">
      <span className="text-2xl font-black gradient-text">{value}</span>
      <span className="text-xs mt-1 text-center" style={{ color: "var(--text-muted)" }}>
        {label}
      </span>
    </div>
  );
}
