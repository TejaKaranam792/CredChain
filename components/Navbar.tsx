"use client";

import Link from "next/link";
import { Shield } from "lucide-react";
import { ThemeToggle } from "./ThemeProvider";

export function Navbar() {
  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 border-b"
      style={{
        background: "rgba(var(--bg-primary-rgb, 10,10,15), 0.8)",
        borderColor: "var(--border)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
      }}
    >
      {/* Logo */}
      <Link href="/" id="nav-logo" className="flex items-center gap-2.5 group">
        <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center shadow-lg shadow-brand-600/30 group-hover:shadow-brand-600/50 transition-shadow duration-200">
          <Shield size={16} className="text-white" />
        </div>
        <span className="font-semibold text-sm tracking-tight" style={{ color: "var(--text-primary)" }}>
          Trust<span className="text-brand-400">Layer</span>
        </span>
      </Link>

      {/* Right side */}
      <div className="flex items-center gap-3">
        <a
          href="https://etherscan.io"
          target="_blank"
          rel="noopener noreferrer"
          id="nav-etherscan-link"
          className="hidden sm:flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-md transition-all duration-150"
          style={{ color: "var(--text-muted)" }}
        >
          Powered by Ethereum
        </a>
        <ThemeToggle />
      </div>
    </nav>
  );
}
