"use client";

import { AiArtifact, Badge, Button } from "@matt-ui/ui";
import { Check, Cpu, Gauge, Layers, Sparkles } from "lucide-react";
import { useState } from "react";
import {
  ARTIFACT_VERSIONS,
  CODE_BY_VERSION,
  TIER_MAP,
  TIERS,
  V3_CODE,
  type TierId,
  type TierSpec,
} from "./data";

const QuotaProgress = ({
  used,
  quota,
  percent,
}: {
  used: string;
  quota: string;
  percent: number;
}) => (
  <div className="flex flex-col gap-2">
    <div className="flex items-baseline justify-between gap-2">
      <div className="flex items-baseline gap-1.5 font-mono tabular-nums">
        <span className="text-xl font-semibold tracking-tight text-foreground">{used}</span>
        <span className="text-xs text-muted-foreground">/ {quota} Tokens</span>
      </div>
      <span className="font-mono text-xs font-medium text-foreground/80 tabular-nums">
        {percent}%
      </span>
    </div>
    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
      <div
        className="h-full rounded-full bg-foreground transition-all duration-300"
        style={{ width: `${percent}%` }}
      />
    </div>
  </div>
);

const MetricGrid = ({ spec }: { spec: TierSpec }) => (
  <div className="grid grid-cols-3 gap-2">
    {[
      { label: "P50 延迟", value: spec.latency, Icon: Gauge },
      { label: "上下文", value: spec.context, Icon: Layers },
      { label: "缓存命中", value: spec.cacheHit, Icon: Cpu },
    ].map(({ label, value, Icon }) => (
      <div
        key={label}
        className="rounded-lg border border-solid border-border/75 bg-muted/30 p-2.5 dark:border-white/10 dark:bg-white/[0.03]"
      >
        <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
          <Icon aria-hidden="true" className="size-3 shrink-0" />
          <span>{label}</span>
        </div>
        <p className="m-0 mt-1 font-mono text-xs font-semibold text-foreground tabular-nums">
          {value}
        </p>
      </div>
    ))}
  </div>
);

const TierSwitcher = ({ value, onChange }: { value: TierId; onChange: (id: TierId) => void }) => (
  <div className="inline-flex rounded-lg border border-solid border-border/75 bg-muted/60 p-0.5 dark:border-white/10 dark:bg-white/[0.04]">
    {TIERS.map((item) => {
      const active = item.id === value;
      return (
        <button
          key={item.id}
          type="button"
          onClick={() => onChange(item.id)}
          className={
            active
              ? "cursor-pointer rounded-md bg-card px-2.5 py-1 text-[11px] font-medium text-foreground shadow-2xs transition-colors dark:bg-white/12"
              : "cursor-pointer rounded-md bg-transparent px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
          }
        >
          {item.name}
        </button>
      );
    })}
  </div>
);

const QuotaFooter = ({
  spec,
  confirmed,
  onConfirm,
}: {
  spec: TierSpec;
  confirmed: boolean;
  onConfirm: () => void;
}) => (
  <div className="flex items-center justify-between gap-3 border-t border-solid border-border/75 pt-3.5 dark:border-white/10">
    <div className="font-mono tabular-nums">
      <span className="text-base font-semibold text-foreground">{spec.price}</span>
      <span className="text-xs text-muted-foreground"> / 月</span>
    </div>
    <Button
      size="sm"
      variant="primary"
      className="bg-foreground text-background hover:bg-foreground/90"
      onClick={onConfirm}
    >
      {confirmed && <Check aria-hidden="true" className="size-3.5" />}
      <span>{confirmed ? `已切换至 ${spec.name}` : `升级至 ${spec.name}`}</span>
    </Button>
  </div>
);

const QuotaPreviewCard = ({ version }: { version: string }) => {
  const [tier, setTier] = useState<TierId>("pro");
  const [confirmed, setConfirmed] = useState(false);
  const spec = TIER_MAP[tier];

  return (
    <div className="flex w-full max-w-md flex-col gap-4 rounded-xl border border-solid border-border bg-card p-5 shadow-sm dark:border-white/10">
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div>
          <div className="flex items-center gap-1.5">
            <Sparkles aria-hidden="true" className="size-3.5 text-foreground/80" />
            <p className="m-0 text-sm font-semibold tracking-tight text-foreground">
              智能体推理额度
            </p>
          </div>
          <p className="m-0 mt-0.5 text-xs text-muted-foreground">
            {version === "v1" ? "当前套餐实时用量" : "计费周期剩余 11 天 · 自动缓存加速"}
          </p>
        </div>
        {version === "v3" ? (
          <TierSwitcher
            value={tier}
            onChange={(next) => {
              setTier(next);
              setConfirmed(false);
            }}
          />
        ) : (
          <Badge variant="secondary" shape="tag">
            {spec.name} · {spec.price}/月
          </Badge>
        )}
      </div>
      <QuotaProgress used={spec.used} quota={spec.quota} percent={spec.percent} />
      {version !== "v1" && <MetricGrid spec={spec} />}
      {version === "v3" && (
        <QuotaFooter spec={spec} confirmed={confirmed} onConfirm={() => setConfirmed(true)} />
      )}
    </div>
  );
};

export default function AiArtifactBasicDemo() {
  const [version, setVersion] = useState("v3");
  const [downloaded, setDownloaded] = useState(false);

  return (
    <div className="flex w-full max-w-3xl flex-col gap-2">
      <AiArtifact
        title="UsageQuotaCard.tsx"
        versions={ARTIFACT_VERSIONS}
        version={version}
        previewSurface="grid"
        data={{ code: CODE_BY_VERSION[version] ?? V3_CODE }}
        preview={<QuotaPreviewCard version={version} />}
        onVersionChange={(ver) => {
          setVersion(ver);
          setDownloaded(false);
        }}
        onDownload={() => setDownloaded(true)}
      />
      {downloaded && (
        <p className="m-0 text-right font-mono text-[11px] text-muted-foreground">
          已触发导出 UsageQuotaCard.tsx（{version}）
        </p>
      )}
    </div>
  );
}
