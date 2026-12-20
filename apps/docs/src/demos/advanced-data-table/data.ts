/**
 * AdvancedDataTable 示例数据。正式组件不内置任何行数据，这里的数据只服务于展示站示例。
 */

export interface ComponentItem {
  id: string;
  name: string;
  pkg: "@matt-ui/ui" | "@matt-ui/motion";
  status: "stable" | "new";
  gzipKb: number;
}

export const ITEMS: ComponentItem[] = [
  { id: "c1", name: "Button", pkg: "@matt-ui/ui", status: "stable", gzipKb: 1.4 },
  { id: "c2", name: "Calendar", pkg: "@matt-ui/ui", status: "new", gzipKb: 3.1 },
  { id: "c3", name: "DatePicker", pkg: "@matt-ui/ui", status: "new", gzipKb: 4.2 },
  { id: "c4", name: "OtpInput", pkg: "@matt-ui/motion", status: "stable", gzipKb: 2.8 },
  { id: "c5", name: "AnimatedFileUpload", pkg: "@matt-ui/motion", status: "new", gzipKb: 3.9 },
];

export interface ApiKeyRow {
  id: string;
  name: string;
  env: "production" | "staging";
  prefix: string;
  lastUsed: string;
  requests: number;
}

export const KEYS: ApiKeyRow[] = [
  {
    id: "k1",
    name: "Web 生产网关",
    env: "production",
    prefix: "mk_live_9a2f",
    lastUsed: "2 分钟前",
    requests: 18420,
  },
  {
    id: "k2",
    name: "CI 自动发布",
    env: "production",
    prefix: "mk_live_3c8e",
    lastUsed: "1 小时前",
    requests: 4120,
  },
  {
    id: "k3",
    name: "预发预览环境",
    env: "staging",
    prefix: "mk_test_7d1b",
    lastUsed: "昨天",
    requests: 890,
  },
  {
    id: "k4",
    name: "本地调试令牌",
    env: "staging",
    prefix: "mk_test_1e5c",
    lastUsed: "3 天前",
    requests: 145,
  },
];

export interface AuditRow {
  id: string;
  route: string;
  theme: "浅色" | "深色";
  violations: number;
  duration: string;
}

export const AUDIT_ROWS: AuditRow[] = [
  { id: "1", route: "/components/sheet", theme: "浅色", violations: 0, duration: "1.1s" },
  { id: "2", route: "/components/sheet", theme: "深色", violations: 0, duration: "1.2s" },
  {
    id: "3",
    route: "/components/team-members-block",
    theme: "浅色",
    violations: 0,
    duration: "1.4s",
  },
  {
    id: "4",
    route: "/components/team-members-block",
    theme: "深色",
    violations: 0,
    duration: "1.3s",
  },
];

export interface StudioAsset {
  id: string;
  name: string;
  craft: "青釉" | "玻璃" | "摄影";
  edition: string;
  status: "在展" | "已藏" | "烧制中";
  studio: string;
}

export const ASSETS: StudioAsset[] = [
  {
    id: "a1",
    name: "雨后青灰茶则",
    craft: "青釉",
    edition: "1/12",
    status: "在展",
    studio: "景德镇三号窑",
  },
  {
    id: "a2",
    name: "海岸灰雾银盐冲印",
    craft: "摄影",
    edition: "3/10",
    status: "在展",
    studio: "暗房二室",
  },
  {
    id: "a3",
    name: "磨砂晨露闻香杯",
    craft: "玻璃",
    edition: "6/20",
    status: "已藏",
    studio: "吹制工坊",
  },
  {
    id: "a4",
    name: "草木灰冰裂花器",
    craft: "青釉",
    edition: "1/5",
    status: "烧制中",
    studio: "景德镇三号窑",
  },
  {
    id: "a5",
    name: "静谧庭院胶片版画",
    craft: "摄影",
    edition: "2/8",
    status: "已藏",
    studio: "暗房二室",
  },
];

/** 模拟业务后端返回的原始部署记录：字段命名与行模型不同，由 adapter 负责转换 */
export interface DeploymentsResponse {
  deployments: {
    deploy_id: string;
    service_name: string;
    target_env: "prod" | "preview";
    commit_sha: string;
    duration_ms: number;
  }[];
}

export interface DeploymentRow {
  id: string;
  service: string;
  env: "生产" | "预览";
  commit: string;
  seconds: number;
}

export const DEPLOYMENTS_RESPONSE: DeploymentsResponse = {
  deployments: [
    {
      deploy_id: "d-301",
      service_name: "edge-gateway",
      target_env: "prod",
      commit_sha: "9f2a4c8e1b",
      duration_ms: 28400,
    },
    {
      deploy_id: "d-302",
      service_name: "billing-api",
      target_env: "preview",
      commit_sha: "3c8e7d1b22",
      duration_ms: 41200,
    },
    {
      deploy_id: "d-303",
      service_name: "docs-site",
      target_env: "prod",
      commit_sha: "7d1b1e5c90",
      duration_ms: 19800,
    },
  ],
};

export const toDeploymentRows = (response: DeploymentsResponse): DeploymentRow[] =>
  response.deployments.map((row) => ({
    id: row.deploy_id,
    service: row.service_name,
    env: row.target_env === "prod" ? "生产" : "预览",
    commit: row.commit_sha.slice(0, 7),
    seconds: Math.round(row.duration_ms / 1000),
  }));
