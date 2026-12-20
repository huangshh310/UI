export interface Deployment {
  id: string;
  project: string;
  region: string;
  status: "运行中" | "构建中" | "已暂停";
  latency: number;
}

export const DEPLOYMENT_ROWS: Deployment[] = [
  { id: "d1", project: "matt-ui-docs", region: "ap-northeast-1", status: "运行中", latency: 18 },
  { id: "d2", project: "registry-edge", region: "ap-southeast-1", status: "运行中", latency: 31 },
  { id: "d3", project: "storybook-ci", region: "eu-central-1", status: "构建中", latency: 94 },
  { id: "d4", project: "tokens-cdn", region: "us-west-2", status: "运行中", latency: 122 },
  { id: "d5", project: "preview-sandbox", region: "ap-northeast-1", status: "已暂停", latency: 42 },
];

export interface PackageRow {
  id: string;
  pkg: string;
  version: string;
  gzip: string;
  status: string;
}

export const PACKAGE_ROWS: PackageRow[] = [
  { id: "1", pkg: "@matt-ui/tokens", version: "0.4.0", gzip: "1.2 KB", status: "稳定" },
  { id: "2", pkg: "@matt-ui/ui", version: "0.4.0", gzip: "18.6 KB", status: "稳定" },
  { id: "3", pkg: "@matt-ui/motion", version: "0.4.0", gzip: "11.4 KB", status: "按需" },
];

export interface KilnBatch {
  id: string;
  code: string;
  glaze: string;
  temp: string;
  yieldRate: string;
  status: "已出窑" | "保温中" | "待入窑";
  recipe: string;
  lead: string;
  note: string;
}

export const KILN_BATCHES: KilnBatch[] = [
  {
    id: "k1",
    code: "KILN-2611A",
    glaze: "草木灰青釉",
    temp: "1280°C",
    yieldRate: "94%",
    status: "已出窑",
    recipe: "高白泥 72% + 稻草灰 18% + 长石 10%",
    lead: "林澈",
    note: "冰裂纹分布均匀，釉层温润透亮，选入秋季驻留展。",
  },
  {
    id: "k2",
    code: "KILN-2611B",
    glaze: "霁蓝铜红窑变",
    temp: "1305°C",
    yieldRate: "88%",
    status: "保温中",
    recipe: "氧化钴 1.4% + 氧化铜 0.6% + 石灰釉基底",
    lead: "苏砚",
    note: "还原焰时间延长 15 分钟，预计明日早间降至 85°C 开窑。",
  },
  {
    id: "k3",
    code: "KILN-2611C",
    glaze: "松烟哑光黑釉",
    temp: "1240°C",
    yieldRate: "—",
    status: "待入窑",
    recipe: "黑铁泥 + 氧化锰 4.2% + 哑光石英砂",
    lead: "周屿",
    note: "已完成素烧与浸釉修足，等待三号电窑空出。",
  },
];

export interface Piece {
  id: string;
  name: string;
  edition: string;
  price: number;
  featured: boolean;
}

export const INITIAL_PIECES: Piece[] = [
  { id: "p1", name: "青灰茶则", edition: "1/12", price: 320, featured: true },
  { id: "p2", name: "磨砂玻璃闻香杯", edition: "4/20", price: 260, featured: false },
  { id: "p3", name: "白蜡木器托", edition: "2/8", price: 480, featured: true },
];

export interface InvoiceRow {
  id: string;
  number: string;
  plan: string;
  amount: string;
  paidAt: string;
}

export const INVOICE_ROWS: InvoiceRow[] = [
  { id: "i1", number: "INV-2026-11", plan: "Pro 团队版", amount: "$49.00", paidAt: "2026-11-01" },
  { id: "i2", number: "INV-2026-10", plan: "Pro 团队版", amount: "$49.00", paidAt: "2026-10-01" },
  {
    id: "i3",
    number: "INV-2026-09",
    plan: "Starter 个人版",
    amount: "$19.00",
    paidAt: "2026-09-01",
  },
  {
    id: "i4",
    number: "INV-2026-08",
    plan: "Starter 个人版",
    amount: "$19.00",
    paidAt: "2026-08-01",
  },
];

export interface ServiceLatencyRow {
  id: string;
  service: string;
  region: string;
  p95Ms: number;
}

export interface TelemetryApiResponse {
  cluster: string;
  nodes: {
    nodeId: string;
    name: string;
    az: string;
    p95: number;
  }[];
}

export const TELEMETRY_API_RESPONSE: TelemetryApiResponse = {
  cluster: "prod-ap",
  nodes: [
    { nodeId: "n1", name: "edge-gateway", az: "ap-east-1", p95: 14 },
    { nodeId: "n2", name: "auth-service", az: "ap-east-1", p95: 29 },
    { nodeId: "n3", name: "billing-worker", az: "ap-southeast-1", p95: 62 },
    { nodeId: "n4", name: "search-indexer", az: "ap-northeast-1", p95: 118 },
  ],
};

export const toServiceLatencyRows = (res: TelemetryApiResponse): ServiceLatencyRow[] =>
  res.nodes.map((node) => ({
    id: node.nodeId,
    service: node.name,
    region: node.az,
    p95Ms: node.p95,
  }));
