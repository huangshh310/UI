/**
 * AiArtifact 示例数据。正式组件不内置任何源码或版本标签，这里的数据只服务于展示站示例。
 */
import type { AiArtifactData } from "@matt-ui/ui";

export type TierId = "pro" | "team" | "scale";

export interface TierSpec {
  id: TierId;
  name: string;
  price: string;
  quota: string;
  used: string;
  percent: number;
  latency: string;
  context: string;
  cacheHit: string;
}

export const TIER_MAP: Record<TierId, TierSpec> = {
  pro: {
    id: "pro",
    name: "Pro",
    price: "$29",
    quota: "2.0M",
    used: "1.42M",
    percent: 71,
    latency: "180ms",
    context: "200K",
    cacheHit: "94.2%",
  },
  team: {
    id: "team",
    name: "Team",
    price: "$89",
    quota: "10M",
    used: "4.65M",
    percent: 46,
    latency: "120ms",
    context: "500K",
    cacheHit: "96.8%",
  },
  scale: {
    id: "scale",
    name: "Scale",
    price: "$249",
    quota: "50M",
    used: "14.2M",
    percent: 28,
    latency: "75ms",
    context: "1M",
    cacheHit: "98.4%",
  },
};

export const TIERS: TierSpec[] = [TIER_MAP.pro, TIER_MAP.team, TIER_MAP.scale];

export const V3_CODE = `// v3: 支持实时切换档位与一键扩容的计费卡片
export function UsageQuotaCard() {
  const [tier, setTier] = useState<"pro" | "team" | "scale">("pro");
  const current = TIER_MAP[tier];

  return (
    <section className="w-full max-w-md rounded-xl border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold">智能体推理额度</p>
          <p className="text-xs text-muted-foreground">计费周期剩余 11 天</p>
        </div>
        <TierTabs value={tier} onChange={setTier} />
      </div>
      <QuotaMeter used={current.used} quota={current.quota} percent={current.percent} />
      <MetricGrid latency={current.latency} context={current.context} hit={current.cacheHit} />
      <Button variant="primary" size="sm">确认切换至 {current.name}</Button>
    </section>
  );
}`;

export const CODE_BY_VERSION: Record<string, string> = {
  v1: `// v1: 极简 AI 额度概览卡
export function UsageQuotaCard() {
  return (
    <section className="rounded-xl border bg-card p-5 shadow-xs">
      <div className="flex items-center justify-between">
        <Badge variant="signal">Pro</Badge>
        <span className="font-mono text-xs text-muted-foreground">71% 已用</span>
      </div>
      <p className="mt-3 text-2xl font-semibold tabular-nums">1.42M / 2.0M</p>
      <div className="mt-3 h-2 rounded-full bg-muted">
        <div className="h-full w-[71%] rounded-full bg-foreground" />
      </div>
    </section>
  );
}`,
  v2: `// v2: 补全实时推理指标三栏
export function UsageQuotaCard() {
  const metrics = [
    { label: "P50 延迟", value: "180ms" },
    { label: "上下文窗口", value: "200K" },
    { label: "缓存命中", value: "94.2%" },
  ];

  return (
    <section className="rounded-xl border bg-card p-5 shadow-xs">
      <header className="flex items-center justify-between">
        <span className="text-sm font-semibold">AI 推理额度</span>
        <Badge variant="signal">Pro · $29/月</Badge>
      </header>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {metrics.map((m) => (
          <div key={m.label} className="rounded-lg border bg-muted/40 p-2.5">
            <span className="text-[11px] text-muted-foreground">{m.label}</span>
            <p className="mt-1 font-mono text-xs font-semibold">{m.value}</p>
          </div>
        ))}
      </div>
    </section>
  );
}`,
  v3: V3_CODE,
};

export const ARTIFACT_VERSIONS = ["v1", "v2", "v3"];

export const TOKEN_SNIPPET: AiArtifactData = {
  language: "css",
  code: `/* 悬浮卡片多层物理阴影与内高光配方 */
:root {
  --ui-specular: rgba(255, 255, 255, 0.72);
  --ui-bevel: rgba(15, 23, 42, 0.08);
  --ui-shadow-sm:
    inset 0 1px 0 0 var(--ui-specular),
    inset 0 -1px 0 0 var(--ui-bevel),
    0 1px 2px 0 rgba(0, 0, 0, 0.06);
  --ui-shadow-md:
    inset 0 1px 0 0 var(--ui-specular),
    0 8px 24px -6px rgba(0, 0, 0, 0.12);
}`,
};

export const SPLIT_SNIPPET: AiArtifactData = {
  language: "tsx",
  code: `export function WeatherPill() {
  return (
    <div className="rounded-2xl border bg-card px-4 py-3 shadow-xs">
      <div className="text-xs text-muted-foreground">京都 · 东山区</div>
      <div className="mt-1 text-2xl font-semibold tabular-nums">21°C 晴转多云</div>
    </div>
  );
}`,
};

/** 模拟业务后端返回的产物记录：字段命名与组件数据模型不同，由 adapter 负责转换 */
export interface GeneratedFileResponse {
  file: { path: string; mime: "text/tsx" | "text/css"; contents: string };
  revision: number;
}

export const GENERATED_FILE_RESPONSE: GeneratedFileResponse = {
  file: {
    path: "src/components/StatusDot.tsx",
    mime: "text/tsx",
    contents: `export function StatusDot({ online }: { online: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs">
      <span className={online ? "size-2 rounded-full bg-success" : "size-2 rounded-full bg-muted"} />
      {online ? "在线" : "离线"}
    </span>
  );
}`,
  },
  revision: 4,
};

export const toArtifact = (response: GeneratedFileResponse): AiArtifactData => ({
  code: response.file.contents,
  language: response.file.mime.replace("text/", ""),
});
