// 抗量子币种榜回退快照：服务端实时取数失败时下发，页面会标注「快照」与本日期。
// 抓取时间：2026-12-05T21:40:25+08:00（CoinGecko 免费接口，分类 quantum-resistant，共 31 个币种）。
import type { QrCoin } from "./quantum-resistant";

export const QR_SNAPSHOT_ASOF = "2026-12-05T21:40:25+08:00";

export const QR_SNAPSHOT_COINS: QrCoin[] = [
  { id: "zcash", symbol: "ZEC", name: "Zcash", price: 770.36, change24h: -17.88542, marketCap: 13121658215, volume24h: 1842674853 },
  { id: "near", symbol: "NEAR", name: "NEAR Protocol", price: 2.61, change24h: -21.52244, marketCap: 3434733156, volume24h: 1252305162 },
  { id: "algorand", symbol: "ALGO", name: "Algorand", price: 0.101907, change24h: -1.13695, marketCap: 923430421, volume24h: 236484418 },
  { id: "injective-protocol", symbol: "INJ", name: "Injective", price: 4.55, change24h: -27.87222, marketCap: 454969631, volume24h: 192212164 },
  { id: "starknet", symbol: "STRK", name: "Starknet", price: 0.04107295, change24h: 17.04177, marketCap: 322972199, volume24h: 282631533 },
  { id: "ozone-chain", symbol: "OZO", name: "Ozone Chain", price: 0.211927, change24h: 1.58553, marketCap: 203659067, volume24h: 669988 },
  { id: "quantum-resistant-ledger", symbol: "QRL", name: "Quantum Resistant Ledger", price: 1.62, change24h: 7.02078, marketCap: 127083461, volume24h: 324287 },
  { id: "nervos-network", symbol: "CKB", name: "Nervos Network", price: 0.00111068, change24h: 18.65856, marketCap: 55584366, volume24h: 42426759 },
  { id: "qubic-network", symbol: "QUBIC", name: "Qubic", price: 2.53054e-07, change24h: -3.78517, marketCap: 37324804, volume24h: 932406 },
  { id: "qanplatform", symbol: "QANX", name: "QANplatform", price: 0.0142575, change24h: -13.9053, marketCap: 23970948, volume24h: 955304 },
  { id: "quantus", symbol: "QTC", name: "Quantus", price: 57.44, change24h: 36.28038, marketCap: 21921969, volume24h: 7429286 },
  { id: "abelian", symbol: "ABEL", name: "Abelian", price: 0.118363, change24h: 15.1484, marketCap: 17297579, volume24h: 36962 },
  { id: "naoris", symbol: "NAORIS", name: "NaoX Protocol", price: 0.0215042, change24h: -29.78738, marketCap: 12887296, volume24h: 2307305 },
  { id: "tensorcash", symbol: "TSC", name: "TensorCash", price: 2.14, change24h: -15.81712, marketCap: 10150249, volume24h: 58604 },
  { id: "verona", symbol: "VERONA", name: "Verona", price: 0.078334, change24h: -5.77104, marketCap: 7260094, volume24h: 167843 },
  { id: "mind-network", symbol: "FHE", name: "Mind Network", price: 0.01603595, change24h: -21.60656, marketCap: 3985882, volume24h: 3847056 },
  { id: "mochimo", symbol: "MCM", name: "Mochimo", price: 0.095414, change24h: -31.27134, marketCap: 2671814, volume24h: 3525.31 },
  { id: "cellframe", symbol: "CELL", name: "Cellframe", price: 0.070298, change24h: -30.02063, marketCap: 2609127, volume24h: 432243 },
  { id: "quantumcoin", symbol: "Q", name: "QuantumCoin", price: 8.0098e-08, change24h: 0.18434, marketCap: 1552288, volume24h: 21410 },
  { id: "minima", symbol: "MINIMA", name: "Minima", price: 0.0022359, change24h: -1.0144, marketCap: 1546968, volume24h: 7950.56 },
  { id: "parano1d", symbol: "NOID", name: "Parano1d", price: 0.113164, change24h: -2.80094, marketCap: 1477185, volume24h: 48489 },
  { id: "qustream", symbol: "QST", name: "QuStream", price: 0.00142094, change24h: -13.60916, marketCap: 1420954, volume24h: 44641 },
  { id: "tidecoin", symbol: "TDC", name: "Tidecoin", price: 0.060414, change24h: 13.77319, marketCap: 1149122, volume24h: 383.0 },
  { id: "qubitcoin-2", symbol: "QTC", name: "Qubitcoin", price: 0.429112, change24h: -12.92102, marketCap: 990555, volume24h: 14977.8 },
  { id: "soqucoin", symbol: "SOQ", name: "Soqucoin", price: 0.00011729, change24h: -7.98273, marketCap: 930365, volume24h: 134910 },
  { id: "neptune-cash", symbol: "NPT", name: "Neptune Cash", price: 0.139874, change24h: 0.03438, marketCap: 683304, volume24h: 1989.83 },
  { id: "qone", symbol: "QONE", name: "qONE", price: 0.00336495, change24h: -11.90502, marketCap: 491677, volume24h: 128717 },
  { id: "neptune-privacy", symbol: "XNT", name: "Neptune Privacy", price: 0.170624, change24h: -9.44641, marketCap: 399162, volume24h: 2544.34 },
  { id: "geeq", symbol: "GEEQ", name: "GEEQ", price: 0.00450764, change24h: 21.98607, marketCap: 306441, volume24h: 10494.01 },
  { id: "amepay", symbol: "AME", name: "AME Chain", price: 0.0001083, change24h: null, marketCap: 108308, volume24h: 42661 },
  { id: "qubix", symbol: "QBX", name: "Qubix", price: 4.03e-06, change24h: -18.46273, marketCap: 3431.56, volume24h: 4.57 },
];
