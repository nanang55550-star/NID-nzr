import { useQuery } from "@tanstack/react-query";

export interface QuoteData {
  symbol: string;
  price: number;
  previousClose: number;
  open: number;
  high: number;
  low: number;
  volume: number | null;
  change: number;
  changePercent: number;
  timestamp: number;
}

async function fetchQuote(symbol: string): Promise<QuoteData> {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  const res = await fetch(`${base}/api/market/quote?symbol=${encodeURIComponent(symbol)}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();

  const result = json?.chart?.result?.[0];
  if (!result) throw new Error("No data from Yahoo Finance");

  const meta = result.meta;
  const price: number = meta.regularMarketPrice ?? meta.previousClose;
  const prevClose: number = meta.previousClose ?? meta.chartPreviousClose;
  const open: number = meta.regularMarketOpen ?? prevClose;
  const high: number = meta.regularMarketDayHigh ?? price;
  const low: number = meta.regularMarketDayLow ?? price;
  const volume: number | null = meta.regularMarketVolume ?? null;
  const change = price - prevClose;
  const changePercent = prevClose !== 0 ? (change / prevClose) * 100 : 0;

  return {
    symbol,
    price,
    previousClose: prevClose,
    open,
    high,
    low,
    volume,
    change,
    changePercent,
    timestamp: Date.now(),
  };
}

export function useIHSG() {
  return useQuery<QuoteData>({
    queryKey: ["quote", "^JKSE"],
    queryFn: () => fetchQuote("^JKSE"),
    refetchInterval: 30_000,
  });
}

export function useUSDIDR() {
  return useQuery<QuoteData>({
    queryKey: ["quote", "USDIDR=X"],
    queryFn: () => fetchQuote("USDIDR=X"),
    refetchInterval: 30_000,
  });
}
