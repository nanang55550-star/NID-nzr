import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useIHSG, useUSDIDR, type QuoteData } from "@/hooks/useMarketData";
import { ParticleBackground } from "@/components/ParticleBackground";
import { MiniSparkline } from "@/components/MiniSparkline";

function formatNumber(n: number, decimals = 2): string {
  return n.toLocaleString("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function formatVolume(v: number | null): string {
  if (v == null) return "—";
  if (v >= 1_000_000_000) return `${(v / 1_000_000_000).toFixed(2)}M`;
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(2)}Jt`;
  if (v >= 1_000) return `${(v / 1_000).toFixed(1)}Rb`;
  return v.toLocaleString("id-ID");
}

function formatTime(ts: number): string {
  return new Date(ts).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

interface StatRowProps {
  label: string;
  value: string;
}

function StatRow({ label, value }: StatRowProps) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-white/5 last:border-0">
      <span className="text-xs font-medium" style={{ color: "hsl(220 20% 55%)" }}>{label}</span>
      <span className="text-sm font-semibold text-white/90">{value}</span>
    </div>
  );
}

interface SkeletonCardProps {
  label: string;
}

function SkeletonCard({ label }: SkeletonCardProps) {
  return (
    <div
      className="market-card rounded-2xl p-6 glow-blue border"
      style={{ background: "hsl(235 40% 12%)", borderColor: "hsl(235 30% 20%)" }}
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="skeleton h-4 w-20 mb-2" />
          <div className="skeleton h-3 w-28" />
        </div>
        <div className="skeleton h-8 w-16 rounded-lg" />
      </div>
      <div className="skeleton h-12 w-48 mb-2" />
      <div className="skeleton h-4 w-32 mb-6" />
      <div className="space-y-2">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex justify-between">
            <div className="skeleton h-3 w-20" />
            <div className="skeleton h-3 w-24" />
          </div>
        ))}
      </div>
    </div>
  );
}

interface MarketCardProps {
  title: string;
  subtitle: string;
  data: QuoteData;
  isIDR?: boolean;
}

function MarketCard({ title, subtitle, data, isIDR = false }: MarketCardProps) {
  const isUp = data.change >= 0;
  const glowClass = isUp ? "glow-green" : "glow-red";
  const upColor = "#10b981";
  const downColor = "#e94560";
  const changeColor = isUp ? upColor : downColor;
  const priceStr = isIDR
    ? `Rp ${formatNumber(data.price, 0)}`
    : formatNumber(data.price, 2);
  const changeStr = `${isUp ? "+" : ""}${formatNumber(data.change, isIDR ? 0 : 2)}`;
  const pctStr = `${isUp ? "+" : ""}${formatNumber(data.changePercent, 2)}%`;

  return (
    <div
      className={`market-card rounded-2xl p-6 border ${glowClass}`}
      style={{ background: "hsl(235 40% 12%)", borderColor: "hsl(235 30% 20%)" }}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-5">
        <div>
          <h2 className="text-base font-bold text-white/90 tracking-wide">{title}</h2>
          <p className="text-xs mt-0.5" style={{ color: "hsl(220 20% 55%)" }}>{subtitle}</p>
        </div>
        <div
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold"
          style={{
            background: `${changeColor}18`,
            color: changeColor,
            border: `1px solid ${changeColor}30`,
          }}
        >
          <span>{isUp ? "▲" : "▼"}</span>
          <span>{pctStr}</span>
        </div>
      </div>

      {/* Main Price */}
      <div className="mb-1">
        <div
          className="text-4xl font-black tracking-tight number-animate"
          style={{ color: changeColor }}
        >
          {priceStr}
        </div>
      </div>

      {/* Change */}
      <div
        className="text-sm font-semibold mb-5"
        style={{ color: changeColor }}
      >
        {changeStr} hari ini
      </div>

      {/* Sparkline */}
      <div className="mb-5 -ml-1">
        <MiniSparkline positive={isUp} />
      </div>

      {/* Stats Grid */}
      <div
        className="rounded-xl p-4"
        style={{ background: "hsl(235 45% 9%)" }}
      >
        <StatRow label="Prev. Close" value={isIDR ? `Rp ${formatNumber(data.previousClose, 0)}` : formatNumber(data.previousClose, 2)} />
        <StatRow label="Open" value={isIDR ? `Rp ${formatNumber(data.open, 0)}` : formatNumber(data.open, 2)} />
        <StatRow label="High" value={isIDR ? `Rp ${formatNumber(data.high, 0)}` : formatNumber(data.high, 2)} />
        <StatRow label="Low" value={isIDR ? `Rp ${formatNumber(data.low, 0)}` : formatNumber(data.low, 2)} />
        {!isIDR && (
          <StatRow label="Volume" value={formatVolume(data.volume)} />
        )}
      </div>

      {/* Timestamp */}
      <p className="mt-4 text-xs" style={{ color: "hsl(220 20% 40%)" }}>
        Diperbarui: {formatTime(data.timestamp)}
      </p>
    </div>
  );
}

export default function Dashboard() {
  const ihsg = useIHSG();
  const usdIdr = useUSDIDR();
  const qc = useQueryClient();

  const isLoading = ihsg.isLoading || usdIdr.isLoading;
  const isRefetching = ihsg.isFetching || usdIdr.isFetching;

  const refresh = useCallback(() => {
    qc.invalidateQueries({ queryKey: ["quote"] });
  }, [qc]);

  const now = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="relative min-h-screen grid-bg overflow-hidden" style={{ background: "hsl(235 50% 7%)" }}>
      <ParticleBackground />

      <div className="relative z-10 max-w-4xl mx-auto px-4 py-10">
        {/* Header */}
        <header className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-3">
            <div className="live-dot w-2 h-2 rounded-full" style={{ background: "#10b981" }} />
            <span className="text-xs font-semibold tracking-widest uppercase" style={{ color: "#10b981" }}>
              Live Data
            </span>
          </div>
          <h1 className="gradient-text text-5xl sm:text-6xl font-black tracking-tight mb-3">
            PasarID
          </h1>
          <p className="text-sm" style={{ color: "hsl(220 20% 55%)" }}>
            Pasar Saham Indonesia Real-Time · {now}
          </p>

          {/* Refresh button */}
          <button
            onClick={refresh}
            disabled={isRefetching}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all"
            style={{
              background: "hsl(235 40% 18%)",
              color: isRefetching ? "hsl(220 20% 40%)" : "hsl(210 40% 80%)",
              border: "1px solid hsl(235 30% 25%)",
              cursor: isRefetching ? "not-allowed" : "pointer",
            }}
          >
            <svg
              className={isRefetching ? "spin-slow" : ""}
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="M23 4v6h-6M1 20v-6h6" />
              <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" />
            </svg>
            {isRefetching ? "Memperbarui..." : "Perbarui Sekarang"}
          </button>

          <p className="mt-2 text-xs" style={{ color: "hsl(220 20% 35%)" }}>
            Auto-refresh setiap 30 detik
          </p>
        </header>

        {/* Error State */}
        {(ihsg.isError || usdIdr.isError) && !isLoading && (
          <div
            className="rounded-2xl p-4 mb-6 text-center text-sm font-medium"
            style={{
              background: "rgba(233,69,96,0.1)",
              border: "1px solid rgba(233,69,96,0.3)",
              color: "#e94560",
            }}
          >
            Gagal memuat data dari Yahoo Finance. Mencoba lagi dalam 30 detik…
          </div>
        )}

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {isLoading ? (
            <>
              <SkeletonCard label="IHSG" />
              <SkeletonCard label="USD/IDR" />
            </>
          ) : (
            <>
              {ihsg.data && (
                <MarketCard
                  title="IHSG"
                  subtitle="Indeks Harga Saham Gabungan · ^JKSE"
                  data={ihsg.data}
                />
              )}
              {usdIdr.data && (
                <MarketCard
                  title="USD / IDR"
                  subtitle="Kurs Dollar Amerika · USDIDR=X"
                  data={usdIdr.data}
                  isIDR
                />
              )}
            </>
          )}
        </div>

        {/* Market Info Footer */}
        <footer className="mt-10 text-center">
          <p className="text-xs" style={{ color: "hsl(220 20% 30%)" }}>
            Data disediakan oleh Yahoo Finance · Hanya untuk referensi · Bukan saran investasi
          </p>
        </footer>
      </div>
    </div>
  );
}
