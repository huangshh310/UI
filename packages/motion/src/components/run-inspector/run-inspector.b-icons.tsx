import { cn } from "@matt-ui/utils";
import {
  Check,
  Code2,
  Clock,
  CreditCard,
  Database,
  FileText,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Terminal,
  XCircle,
} from "lucide-react";
import { isValidElement, type ReactNode } from "react";
import type {
  RunInspectorLabels,
  RunSpanIcon,
  RunSpanKind,
  RunSpanStatus,
} from "./run-inspector.types.js";
import { riStatusPillClass } from "./run-inspector.variants.js";

export function RiTitleSparkle() {
  return (
    <Sparkles size={15} strokeWidth={1.8} aria-hidden="true" className="shrink-0 text-signal" />
  );
}

const ICON_COMPONENTS: Record<RunSpanIcon, { Comp: typeof Sparkles; tone: string }> = {
  spark: { Comp: Sparkles, tone: "text-palette-orange" },
  search: { Comp: Search, tone: "text-palette-cyan" },
  doc: { Comp: FileText, tone: "text-foreground/75" },
  db: { Comp: Database, tone: "text-palette-blue" },
  star: { Comp: Star, tone: "text-palette-amber" },
  code: { Comp: Code2, tone: "text-foreground/80" },
  stripe: { Comp: CreditCard, tone: "text-palette-purple" },
  shield: { Comp: ShieldCheck, tone: "text-palette-purple" },
  terminal: { Comp: Terminal, tone: "text-foreground/80" },
};

export function RiSpanGlyph({
  icon,
  kind,
}: {
  icon?: RunSpanIcon | ReactNode;
  kind?: RunSpanKind;
}) {
  if (isValidElement(icon)) return icon;
  const key =
    typeof icon === "string" && Object.hasOwn(ICON_COMPONENTS, icon)
      ? (icon as RunSpanIcon)
      : undefined;
  const entry = key
    ? ICON_COMPONENTS[key]
    : kind === "llm"
      ? ICON_COMPONENTS.spark
      : ICON_COMPONENTS.code;
  const Comp = entry.Comp;
  return <Comp size={12} strokeWidth={1.8} aria-hidden="true" className={entry.tone} />;
}

export function RiStatusPill({
  status,
  reducedMotion,
  labels,
}: {
  status: RunSpanStatus;
  reducedMotion: boolean;
  labels: RunInspectorLabels;
}) {
  if (status === "done") {
    return (
      <span className={riStatusPillClass(status)}>
        <Check size={11} strokeWidth={2.2} aria-hidden="true" />
        <span>{labels.statusDone}</span>
      </span>
    );
  }
  if (status === "failed") {
    return (
      <span className={riStatusPillClass(status)}>
        <XCircle size={11} strokeWidth={2} aria-hidden="true" />
        <span>{labels.statusFailed}</span>
      </span>
    );
  }
  if (status === "waiting") {
    return (
      <span className={riStatusPillClass(status)}>
        <Clock size={11} strokeWidth={2} aria-hidden="true" />
        <span>{labels.statusWaiting}</span>
      </span>
    );
  }
  return (
    <span className={riStatusPillClass(status)}>
      <span
        aria-hidden="true"
        className={cn(
          "inline-block size-2.5 rounded-full border-[1.5px] border-info/30 border-t-info",
          !reducedMotion && "animate-spin",
        )}
      />
      <span>{labels.statusRunning}</span>
    </span>
  );
}
