import type { Metadata } from "next";
import RelatedTools from "@/components/RelatedTools";
import { ToolJsonLd } from "@/components/SeoJsonLd";
import QuantumResistantToolClient from "@/components/QuantumResistantToolClient";
import { getTool } from "@/lib/tools";
import { SITE_NAME, SITE_URL } from "@/lib/site";

// 专属工具页：/tool/quantum-resistant 站内直接看抗量子币种榜——
// CoinGecko Quantum-Resistant 分类全名单：现价、24h 涨跌、市值与成交量，
// 范围口径公开（成分以 CoinGecko 分类为准），只做数据整理，不给买卖建议。
const tool = getTool("quantum-resistant")!;
const path = "/tool/quantum-resistant";

const TITLE = `抗量子币种榜｜${SITE_NAME.zh}`;
const DESCRIPTION =
  "在 18btc 站内看抗量子币种榜：CoinGecko Quantum-Resistant 分类全部成分币的现价、24 小时涨跌、市值与成交量，顶部给出分类总市值，每行数字带数据时间。口径公开：成分以 CoinGecko 分类为准、会调整，分类是编辑口径不等于技术审计；取数失败回退快照并标注日期。本页只做数据整理，不构成投资建议。";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "抗量子币种",
    "抗量子币种榜",
    "量子计算 加密货币",
    "后量子密码",
    "Zcash",
    "QRL",
    "CoinGecko 抗量子分类",
    "币圈工具导航",
    "18btc",
  ],
  ...(SITE_URL !== "" ? { alternates: { canonical: SITE_URL + path } } : {}),
  openGraph: {
    type: "website",
    locale: "zh_CN",
    alternateLocale: ["en_US"],
    ...(SITE_URL !== "" ? { url: SITE_URL + path } : {}),
    siteName: SITE_NAME.zh,
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: tool.oneLiner.zh,
  },
};

export default async function QuantumResistantToolPage({
  searchParams,
}: {
  searchParams: Promise<{ ads?: string }>;
}) {
  const { ads } = await searchParams;
  return (
    <>
      <QuantumResistantToolClient adsPreview={ads === "preview"} />
      <RelatedTools slug="quantum-resistant" />
      <ToolJsonLd slug="quantum-resistant" />
    </>
  );
}
