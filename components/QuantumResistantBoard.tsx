"use client";

import { useEffect, useMemo, useState } from "react";
import type { Lang } from "@/lib/site";
import { useLang } from "./LangProvider";
import {
  fetchQrBoard,
  sortQrCoins,
  type QrPayload,
  type QrSortKey,
} from "@/lib/quantum-resistant";

function fmtPrice(v: number | null): string {
  if (v === null || v === undefined) return "—";
  if (v >= 1) return `$${v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  return `$${v.toPrecision(4)}`;
}

function fmtPct(v: number | null): string {
  if (v === null || v === undefined) return "—";
  const sign = v > 0 ? "+" : v < 0 ? "−" : "";
  return `${sign}${Math.abs(v).toFixed(2)}%`;
}

function fmtUsd(v: number | null): string {
  if (v === null || v === undefined) return "—";
  if (Math.abs(v) >= 1e9) return `$${(v / 1e9).toFixed(2)}B`;
  if (Math.abs(v) >= 1e6) return `$${(v / 1e6).toFixed(1)}M`;
  if (Math.abs(v) >= 1e3) return `$${(v / 1e3).toFixed(1)}K`;
  return `$${v.toFixed(0)}`;
}

function fmtDateTime(iso: string | null): string {
  if (!iso) return "—";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "—";
  const p = (x: number) => String(x).padStart(2, "0");
  return `${dt.getFullYear()}-${p(dt.getMonth() + 1)}-${p(dt.getDate())} ${p(dt.getHours())}:${p(dt.getMinutes())}`;
}

interface BoardDict {
  boardKicker: string;
  boardMeta: string;
  dataTimeLabel: string;
  snapshotNote: string;
  totalMcapLabel: string;
  countLabel: string;
  topLabel: string;
  gainersLabel: string;
  sortLabel: string;
  sortMcap: string;
  sortChange: string;
  sortVolume: string;
  refreshBtn: string;
  loading: string;
  loadError: string;
  tableTitle: string;
  colRank: string;
  colCoin: string;
  colPrice: string;
  colChange: string;
  colMcap: string;
  colVolume: string;
  scopeTitle: string;
  scopeBody: string;
  methodTitle: string;
  methodBody: string;
  disclaimerTitle: string;
  disclaimerBody: string;
  sourcesTitle: string;
  sourceBoard: string;
  sourceApi: string;
}

const DICT: Record<Lang, BoardDict> = {
  zh: {
    "boardKicker": "抗量子币种榜 · CoinGecko 分类全名单",
    "boardMeta": "数据取自 CoinGecko 免费接口 · 分类 Quantum-Resistant",
    "dataTimeLabel": "数据时间",
    "snapshotNote": "实时取数失败，当前显示 {date} 的快照数据，不是实时行情。",
    "totalMcapLabel": "分类总市值（榜内合计）",
    "countLabel": "榜内币种",
    "topLabel": "市值第一名",
    "gainersLabel": "24 小时上涨 / 下跌",
    "sortLabel": "排序",
    "sortMcap": "市值最大",
    "sortChange": "24h 涨幅最高",
    "sortVolume": "24h 成交量最大",
    "refreshBtn": "刷新数据",
    "loading": "正在取数…",
    "loadError": "取数失败，请稍后刷新重试。",
    "tableTitle": "币种榜",
    "colRank": "排名",
    "colCoin": "币种",
    "colPrice": "现价",
    "colChange": "24h 涨跌",
    "colMcap": "市值",
    "colVolume": "24h 成交量",
    "scopeTitle": "范围说明（先看口径）",
    "scopeBody": "本榜的收录范围只有一个标准：CoinGecko 的 Quantum-Resistant 分类。榜内币种与该分类当日成分完全一致，分类由 CoinGecko 维护、成分增减由它决定，本站不增删、不自选。特别提醒：分类是行情站的编辑归类，不是技术审计——一个项目是否真正落地了抗量子签名（格密码、哈希签名等后量子方案），和它在不在这个分类里，是两个独立的问题：已落地抗量子方案的项目可能不在分类内，分类内的项目抗量子进度也深浅不一。看名单先对口径，不要把上榜当成抗量子认证。",
    "methodTitle": "榜单口径（全部公开）",
    "methodBody": "数据来自 CoinGecko 免费接口的分类行情：本站服务端按分类取回全部成分币的现价、24 小时涨跌、市值与 24 小时成交量，裁剪后下发，缓存约 10 分钟，页面上方标注数据时间。服务端取数失败时，回退显示最近一次快照并标注「快照」与快照日期，不拿旧数据冒充实时。分类总市值为榜内币种市值合计；单个币种某个字段接口未给时显示「—」，不补估算值。",
    "disclaimerTitle": "仅供参考，不构成投资建议",
    "disclaimerBody": "本页只把公开行情按分类整理展示：价格与涨跌随时在变，分类成分也会被 CoinGecko 调整。本页不提供买卖建议、目标价或收益承诺；动手前请自己核对最新行情与项目资料。",
    "sourcesTitle": "数据来源",
    "sourceBoard": "CoinGecko 抗量子分类页",
    "sourceApi": "CoinGecko API 文档",
  },
  en: {
    "boardKicker": "Quantum-Resistant Coins Board · the full CoinGecko category",
    "boardMeta": "Data from CoinGecko's free API · category: Quantum-Resistant",
    "dataTimeLabel": "Data as of",
    "snapshotNote": "Live fetch failed — showing the snapshot dated {date}, not live prices.",
    "totalMcapLabel": "Category market cap (sum of listed coins)",
    "countLabel": "Coins listed",
    "topLabel": "Largest by market cap",
    "gainersLabel": "24h gainers / losers",
    "sortLabel": "Sort by",
    "sortMcap": "Largest market cap",
    "sortChange": "Highest 24h gain",
    "sortVolume": "Highest 24h volume",
    "refreshBtn": "Refresh data",
    "loading": "Fetching data…",
    "loadError": "Fetch failed — please refresh and retry in a moment.",
    "tableTitle": "Coin ranking",
    "colRank": "Rank",
    "colCoin": "Coin",
    "colPrice": "Price",
    "colChange": "24h change",
    "colMcap": "Market cap",
    "colVolume": "24h volume",
    "scopeTitle": "Scope — read this first",
    "scopeBody": "This board has exactly one inclusion rule: CoinGecko's Quantum-Resistant category. The coins listed are exactly that category's members on the data date shown; CoinGecko maintains the category and decides its membership — this site adds and removes nothing. One warning matters: a category is an editorial grouping by a market-data site, not a technical audit. Whether a project has actually shipped quantum-resistant signatures (post-quantum schemes such as lattice-based or hash-based signatures) and whether it sits in this category are two independent questions — a project with working post-quantum signatures may be absent from the category, and category members are at very different stages. Check the scope before the prices, and do not treat a listing here as a quantum-resistance certification.",
    "methodTitle": "How the board works (fully disclosed)",
    "methodBody": "Figures come from CoinGecko's free category endpoint: this site's server fetches every member coin's price, 24h change, market cap and 24h volume, trims the fields and serves them to the page, cached for about 10 minutes; the data time is shown at the top. If the server fetch fails, the page falls back to the most recent snapshot, labelled as a snapshot with its date — stale data is never dressed up as live. The category total is the sum of the listed coins' market caps; any field the API does not return shows as “—” rather than an estimate.",
    "disclaimerTitle": "For reference only — not investment advice",
    "disclaimerBody": "This page only organises public market data by category: prices and changes move constantly, and CoinGecko can change the category's membership at any time. Nothing here is a buy or sell recommendation, a price target or a promise of returns — verify the latest prices and project documents yourself before acting.",
    "sourcesTitle": "Data sources",
    "sourceBoard": "CoinGecko Quantum-Resistant category",
    "sourceApi": "CoinGecko API docs",
  },
  tw: {
    "boardKicker": "抗量子幣種榜 · CoinGecko 分類全名單",
    "boardMeta": "資料取自 CoinGecko 免費介面 · 分類 Quantum-Resistant",
    "dataTimeLabel": "資料時間",
    "snapshotNote": "實時取數失敗，當前顯示 {date} 的快照資料，不是實時行情。",
    "totalMcapLabel": "分類總市值（榜內合計）",
    "countLabel": "榜內幣種",
    "topLabel": "市值第一名",
    "gainersLabel": "24 小時上漲 / 下跌",
    "sortLabel": "排序",
    "sortMcap": "市值最大",
    "sortChange": "24h 漲幅最高",
    "sortVolume": "24h 成交量最大",
    "refreshBtn": "重新整理資料",
    "loading": "正在取數…",
    "loadError": "取數失敗，請稍後重新整理重試。",
    "tableTitle": "幣種榜",
    "colRank": "排名",
    "colCoin": "幣種",
    "colPrice": "現價",
    "colChange": "24h 漲跌",
    "colMcap": "市值",
    "colVolume": "24h 成交量",
    "scopeTitle": "範圍說明（先看口徑）",
    "scopeBody": "本榜的收錄範圍只有一個標準：CoinGecko 的 Quantum-Resistant 分類。榜內幣種與該分類當日成分完全一致，分類由 CoinGecko 維護、成分增減由它決定，本站不增刪、不自選。特別提醒：分類是行情站的編輯歸類，不是技術審計——一個專案是否真正落地了抗量子簽名（格密碼、雜湊簽名等後量子方案），和它在不在這個分類裡，是兩個獨立的問題：已落地抗量子方案的專案可能不在分類內，分類內的專案抗量子進度也深淺不一。看名單先對口徑，不要把上榜當成抗量子認證。",
    "methodTitle": "榜單口徑（全部公開）",
    "methodBody": "資料來自 CoinGecko 免費介面的分類行情：本站服務端按分類取回全部成分幣的現價、24 小時漲跌、市值與 24 小時成交量，裁剪後下發，快取約 10 分鐘，頁面上方標註資料時間。服務端取數失敗時，回退顯示最近一次快照並標註「快照」與快照日期，不拿舊資料冒充實時。分類總市值為榜內幣種市值合計；單個幣種某個欄位介面未給時顯示「—」，不補估算值。",
    "disclaimerTitle": "僅供參考，不構成投資建議",
    "disclaimerBody": "本頁只把公開行情按分類整理展示：價格與漲跌隨時在變，分類成分也會被 CoinGecko 調整。本頁不提供買賣建議、目標價或收益承諾；動手前請自己核對最新行情與專案資料。",
    "sourcesTitle": "資料來源",
    "sourceBoard": "CoinGecko 抗量子分類頁",
    "sourceApi": "CoinGecko API 文件",
  },
};

export default function QuantumResistantBoard() {
  const { lang } = useLang();
  const d = DICT[lang];
  const [sortKey, setSortKey] = useState<QrSortKey>("marketCap");
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [payload, setPayload] = useState<QrPayload | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadFailed(false);
    fetchQrBoard()
      .then(({ payload: p, loadFailed: f }) => {
        if (cancelled) return;
        setLoading(false);
        if (f || !p || !p.coins || p.coins.length === 0) {
          setLoadFailed(true);
          return;
        }
        setPayload(p);
      })
      .catch(() => {
        if (cancelled) return;
        setLoadFailed(true);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  const coins = useMemo(() => payload?.coins ?? [], [payload]);
  const sorted = useMemo(() => sortQrCoins(coins, sortKey), [coins, sortKey]);
  const top = useMemo(() => {
    if (coins.length === 0) return null;
    return [...coins].sort((a, b) => (b.marketCap ?? -1) - (a.marketCap ?? -1))[0];
  }, [coins]);
  const topShare =
    top && payload?.totalMarketCap
      ? ((top.marketCap ?? 0) / payload.totalMarketCap) * 100
      : null;
  const gainers = coins.filter((c) => (c.change24h ?? 0) > 0).length;
  const losers = coins.filter((c) => (c.change24h ?? 0) < 0).length;

  return (
    <section className="card" aria-label={d.boardKicker}>
      <div className="burn-board-head">
        <h2 className="burn-board-title">{d.boardKicker}</h2>
        <p className="burn-board-meta">
          {d.boardMeta}
          {payload ? ` · ${d.dataTimeLabel} ${fmtDateTime(payload.fetchedAt)}` : ""}
        </p>
      </div>

      {payload?.source === "snapshot" && (
        <p className="burn-note" style={{ marginTop: 10 }}>
          {d.snapshotNote.replace("{date}", fmtDateTime(payload.fetchedAt))}
        </p>
      )}

      <div className="mood-controls">
        <label>
          {d.sortLabel}
          <select value={sortKey} onChange={(e) => setSortKey(e.target.value as QrSortKey)}>
            <option value="marketCap">{d.sortMcap}</option>
            <option value="change24h">{d.sortChange}</option>
            <option value="volume24h">{d.sortVolume}</option>
          </select>
        </label>
        <button
          type="button"
          className="btn primary"
          onClick={() => setRefreshKey((k) => k + 1)}
        >
          {d.refreshBtn}
        </button>
      </div>

      {loading && <p className="burn-note">{d.loading}</p>}

      {!loading && loadFailed && (
        <p className="burn-note">{d.loadError}</p>
      )}

      {!loading && payload && coins.length > 0 && (
        <>
          <div className="cycle-grid" style={{ marginTop: 12 }}>
            <div className="cycle-card">
              <p className="cycle-card-label">{d.totalMcapLabel}</p>
              <div className="cycle-position-row">
                <span className="cycle-position" style={{ fontSize: 32 }}>
                  {fmtUsd(payload.totalMarketCap)}
                </span>
              </div>
            </div>
            <div className="cycle-card">
              <p className="cycle-card-label">{d.countLabel}</p>
              <div className="cycle-position-row">
                <span className="cycle-position" style={{ fontSize: 32 }}>
                  {coins.length}
                </span>
              </div>
            </div>
            <div className="cycle-card">
              <p className="cycle-card-label">{d.topLabel}</p>
              {top && (
                <div className="cycle-position-row">
                  <span className="cycle-position" style={{ fontSize: 32 }}>
                    {top.symbol}
                  </span>
                  <span className="body-text">
                    {topShare !== null ? `${topShare.toFixed(1)}%` : ""}
                  </span>
                </div>
              )}
            </div>
            <div className="cycle-card">
              <p className="cycle-card-label">{d.gainersLabel}</p>
              <div className="cycle-position-row">
                <span className="cycle-position" style={{ fontSize: 32 }}>
                  {gainers} / {losers}
                </span>
              </div>
            </div>
          </div>

          <h3 className="sub-title">{d.tableTitle}</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{d.colRank}</th>
                  <th>{d.colCoin}</th>
                  <th>{d.colPrice}</th>
                  <th>{d.colChange}</th>
                  <th>{d.colMcap}</th>
                  <th>{d.colVolume}</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((c, i) => (
                  <tr key={c.id || c.symbol}>
                    <td>{i + 1}</td>
                    <td>
                      <strong>{c.name}</strong>
                      <br />
                      <span style={{ color: "var(--muted)", fontSize: 13 }}>{c.symbol}</span>
                    </td>
                    <td>{fmtPrice(c.price)}</td>
                    <td
                      style={{
                        color:
                          c.change24h === null
                            ? undefined
                            : c.change24h >= 0
                              ? "var(--green, #1a9e54)"
                              : "var(--red)",
                      }}
                    >
                      {fmtPct(c.change24h)}
                    </td>
                    <td>{fmtUsd(c.marketCap)}</td>
                    <td>{fmtUsd(c.volume24h)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <h3 className="sub-title">{d.scopeTitle}</h3>
      <p className="body-text">{d.scopeBody}</p>

      <h3 className="sub-title">{d.methodTitle}</h3>
      <p className="body-text">{d.methodBody}</p>

      <h3 className="sub-title">{d.disclaimerTitle}</h3>
      <p className="body-text">{d.disclaimerBody}</p>

      <h3 className="sub-title">{d.sourcesTitle}</h3>
      <p className="body-text">
        CoinGecko ·{" "}
        <a
          href="https://www.coingecko.com/en/categories/quantum-resistant"
          target="_blank"
          rel="noopener noreferrer"
        >
          {d.sourceBoard}
        </a>
        {" · "}
        <a
          href="https://docs.coingecko.com"
          target="_blank"
          rel="noopener noreferrer"
        >
          {d.sourceApi}
        </a>
      </p>
    </section>
  );
}
