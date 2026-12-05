import { NextResponse } from "next/server";
import type { QrCoin, QrPayload } from "@/lib/quantum-resistant";
import {
  QR_SNAPSHOT_ASOF,
  QR_SNAPSHOT_COINS,
} from "@/lib/quantum-resistant-snapshot";

export const dynamic = "force-dynamic";

// 缓存（与本站 /api/stablecoin-yields 同一套模式：命中直出、失败回退 stale）：
// - 成功缓存 10 分钟；失败只记 60 秒失败短路，源恢复后至多 60 秒自动重试；
// - 实时取数失败时回退：先用最近一次成功数据，都没有则用仓库内置快照
//   （lib/quantum-resistant-snapshot.ts），payload.source 标 "snapshot"，
//   fetchedAt 为快照抓取时刻，页面据此标注快照日期，不冒充实时。
const BOARD_TTL_MS = 10 * 60 * 1000;
const FAIL_TTL_MS = 60 * 1000;
const UPSTREAM_TIMEOUT_MS = 25_000;

let boardCache: { at: number; data: QrPayload } | null = null;
let boardFail: { at: number; error: string } | null = null;

const num = (v: unknown): number | null =>
  typeof v === "number" && Number.isFinite(v) ? v : null;

function snapshotPayload(error?: string): QrPayload {
  const total = QR_SNAPSHOT_COINS.reduce((s, c) => s + (c.marketCap ?? 0), 0);
  return {
    fetchedAt: QR_SNAPSHOT_ASOF,
    source: "snapshot",
    totalMarketCap: total > 0 ? total : null,
    coins: QR_SNAPSHOT_COINS,
    ...(error ? { error } : {}),
  };
}

async function fetchBoard(): Promise<QrPayload> {
  const url =
    "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd" +
    "&category=quantum-resistant&order=market_cap_desc&per_page=100&page=1" +
    "&price_change_percentage=24h";
  const res = await fetch(url, {
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    headers: { accept: "application/json" },
  });
  if (!res.ok) throw new Error(`CoinGecko markets HTTP ${res.status}`);
  const json = (await res.json()) as Array<Record<string, unknown>>;
  if (!Array.isArray(json) || json.length === 0) {
    throw new Error("CoinGecko markets returned no rows");
  }
  const coins: QrCoin[] = json.map((c) => ({
    id: typeof c.id === "string" ? c.id : "",
    symbol: typeof c.symbol === "string" ? c.symbol.toUpperCase() : "",
    name: typeof c.name === "string" ? c.name : "",
    price: num(c.current_price),
    change24h: num(c.price_change_percentage_24h),
    marketCap: num(c.market_cap),
    volume24h: num(c.total_volume),
  }));
  const total = coins.reduce((s, c) => s + (c.marketCap ?? 0), 0);
  return {
    fetchedAt: new Date().toISOString(),
    source: "live",
    totalMarketCap: total > 0 ? total : null,
    coins,
  };
}

async function getBoard(): Promise<QrPayload> {
  const now = Date.now();
  if (boardCache && now - boardCache.at < BOARD_TTL_MS) return boardCache.data;
  if (boardFail && now - boardFail.at < FAIL_TTL_MS) {
    if (boardCache) return boardCache.data;
    return snapshotPayload(boardFail.error);
  }
  try {
    const data = await fetchBoard();
    boardCache = { at: Date.now(), data };
    boardFail = null;
    return data;
  } catch (err) {
    boardFail = { at: Date.now(), error: String(err) };
    if (boardCache) return boardCache.data;
    return snapshotPayload(boardFail.error);
  }
}

export async function GET() {
  const payload = await getBoard();
  return NextResponse.json(payload);
}
