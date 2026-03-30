"use client";

import { useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Search, ArrowRight, Loader2, AlertCircle } from "lucide-react";
import { isValidAddress } from "@/lib/ethers";

interface SearchBarProps {
  defaultValue?: string;
  size?: "sm" | "lg";
}

export function SearchBar({ defaultValue = "", size = "lg" }: SearchBarProps) {
  const [value, setValue] = useState(defaultValue);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const handleSubmit = useCallback(
    async (e?: React.FormEvent) => {
      e?.preventDefault();
      const trimmed = value.trim();
      if (!trimmed) {
        setError("Please enter a wallet address.");
        inputRef.current?.focus();
        return;
      }
      if (!isValidAddress(trimmed)) {
        setError("Invalid Ethereum address. Please double-check and try again.");
        return;
      }
      setError(null);
      setLoading(true);
      router.push(`/result/${trimmed}`);
    },
    [value, router]
  );

  const isLg = size === "lg";

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full"
      id="wallet-search-form"
      noValidate
    >
      <div className="relative flex items-center">
        {/* Icon */}
        <div
          className="absolute left-4 flex items-center pointer-events-none"
          style={{ color: "var(--text-muted)" }}
        >
          <Search size={isLg ? 20 : 16} />
        </div>

        {/* Input */}
        <input
          ref={inputRef}
          id="wallet-address-input"
          type="text"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (error) setError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSubmit();
          }}
          placeholder="0x... or ENS name"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          className={`search-input w-full font-mono rounded-xl ${
            isLg
              ? "pl-12 pr-40 py-4 text-base"
              : "pl-10 pr-32 py-3 text-sm"
          } ${error ? "border-red-500/50 focus:border-red-500" : ""}`}
          aria-label="Wallet address input"
          aria-describedby={error ? "search-error" : undefined}
          aria-invalid={!!error}
        />

        {/* CTA Button */}
        <button
          type="submit"
          id="check-trust-score-btn"
          disabled={loading}
          className={`absolute right-2 flex items-center gap-2 font-semibold rounded-lg transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed ${
            isLg
              ? "px-5 py-2.5 text-sm"
              : "px-4 py-2 text-xs"
          } bg-brand-600 hover:bg-brand-500 text-white shadow-lg shadow-brand-600/25 hover:shadow-brand-500/40`}
          aria-label="Check trust score"
        >
          {loading ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <>
              <span>Check Score</span>
              <ArrowRight size={14} />
            </>
          )}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div
          id="search-error"
          role="alert"
          className="flex items-center gap-2 mt-3 text-sm text-red-400 animate-fade-in-up"
        >
          <AlertCircle size={14} />
          <span>{error}</span>
        </div>
      )}
    </form>
  );
}
