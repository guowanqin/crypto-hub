// 抗量子币种榜（quantum-resistant）：CoinGecko「Quantum-Resistant」分类全名单。
//
// 数据源：CoinGecko 免费接口（无 key）分类行情
//   https://api.coingecko.com/api/v3/coins/markets?category=quantum-resistant
//   本站服务端取回后裁剪下发（app/api/quantum-resistant），浏览器不直连
//   CoinGecko；服务端取数失败时回退最近一次快照并在页面标注快照日期。
//
// 口径（页面公开）：收录范围与 CoinGecko 该分类当日成分完全一致，分类由
//   CoinGecko 维护、成分会调整；分类是行情站的编辑口径，不等于技术审计。
//   本页只做数据整理与展示，不给买卖建议、目标价或收益承诺。

export interface QrCoin {
  /** CoinGecko 币种 id，如 "zcash"。 */
  id: string;
  /** 大写代码，如 "ZEC"。 */
  symbol: string;
  name: string;
  /** 现价（USD），接口未给时为 null。 */
  price: number | null;
  /** 24 小时涨跌（%），接口未给时为 null。 */
  change24h: number | null;
  /** 市值（USD），接口未给时为 null。 */
  marketCap: number | null;
  /** 24 小时成交量（USD），接口未给时为 null。 */
  volume24h: number | null;
}

/** 服务端下发的裁剪数据（/api/quantum-resistant 返回体）。 */
export interface QrPayload {
  /** 数据时间（ISO 字符串）：实时数据为取回时刻，快照为快照抓取时刻。 */
  fetchedAt: string;
  /** live = 实时取回；snapshot = 取数失败回退的快照，页面须标注。 */
  source: "live" | "snapshot";
  /** 分类总市值（榜内币种市值合计，USD）。 */
  totalMarketCap: number | null;
  coins: QrCoin[] | null;
  error?: string;
}

/** 浏览器取数：只调本站 /api/quantum-resistant，浏览器缓存 10 分钟。 */
export async function fetchQrBoard(): Promise<{
  payload: QrPayload | null;
  loadFailed: boolean;
}> {
  const cacheKey = "qr:board";
  try {
    const raw = localStorage.getItem(cacheKey);
    if (raw) {
      const parsed = JSON.parse(raw) as { t: number; data: QrPayload };
      if (Date.now() - parsed.t <= 10 * 60_000 && parsed.data.coins) {
        return { payload: parsed.data, loadFailed: false };
      }
    }
  } catch {
    // 缓存读失败不影响主流程
  }
  try {
    const res = await fetch("/api/quantum-resistant");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const payload = (await res.json()) as QrPayload;
    if (!payload.coins || payload.coins.length === 0) {
      return { payload: null, loadFailed: true };
    }
    try {
      localStorage.setItem(cacheKey, JSON.stringify({ t: Date.now(), data: payload }));
    } catch {
      // 缓存写失败不影响主流程
    }
    return { payload, loadFailed: false };
  } catch {
    return { payload: null, loadFailed: true };
  }
}

export type QrSortKey = "marketCap" | "change24h" | "volume24h";

/** 按所选口径降序排序（缺失值排最后）。 */
export function sortQrCoins(rows: QrCoin[], key: QrSortKey): QrCoin[] {
  const out = [...rows];
  const val = (r: QrCoin): number => {
    if (key === "change24h") return r.change24h ?? -Infinity;
    if (key === "volume24h") return r.volume24h ?? -Infinity;
    return r.marketCap ?? -Infinity;
  };
  out.sort((a, b) => val(b) - val(a));
  return out;
}
