import { cn } from "@matt-ui/utils";
import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { WM_PIXEL_MARK } from "./workflow-monitor.a-model.js";
import type { MonitorBrowserPage } from "./workflow-monitor.types.js";

export function WmAgentPixelMark({
  busy,
  reducedMotion,
}: {
  busy: boolean;
  reducedMotion: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      data-wm-mark=""
      data-busy={busy ? "true" : undefined}
      className="grid shrink-0 grid-cols-3 gap-[1.5px]"
    >
      {WM_PIXEL_MARK.map((lit, idx) => {
        const delay = (Math.floor(idx / 3) + (idx % 3)) * 0.12;
        if (!lit) return <span key={idx} className="block size-[3px] rounded-[0.75px]" />;
        if (!busy || reducedMotion) {
          return <span key={idx} className="block size-[3px] rounded-[0.75px] bg-palette-blue" />;
        }
        return (
          <motion.span
            key={idx}
            animate={{ opacity: [0.28, 1, 0.28] }}
            transition={{ duration: 1.2, repeat: Infinity, delay, ease: "easeInOut" }}
            className="block size-[3px] rounded-[0.75px] bg-palette-blue"
          />
        );
      })}
    </span>
  );
}

function BuiltinDraftPreview({ page }: { page: MonitorBrowserPage }) {
  return (
    <div className="flex flex-col justify-center bg-secondary/25 px-5 py-5">
      <div className="rounded-xl bg-card p-3.5 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04)]">
        <div className="flex items-center gap-2">
          <WmAgentPixelMark busy={false} reducedMotion />
          <span className="truncate text-xs font-medium text-foreground">
            {page.draftName ?? "工作区智能助手"}
          </span>
          {page.draftBadge ? (
            <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
              {page.draftBadge}
            </span>
          ) : null}
        </div>
        {page.draftGreeting ? (
          <p className="m-0 mt-2.5 rounded-lg bg-secondary/60 px-2.5 py-2 text-[11.5px] leading-4 text-muted-foreground">
            {page.draftGreeting}
          </p>
        ) : null}
        {page.draftAliasValue ? (
          <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <span>{page.draftAliasLabel ?? "唤醒词"}</span>
            <span className="rounded bg-info-soft px-1.5 py-0.5 font-medium text-info">
              {page.draftAliasValue}
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function WmPageFieldList({
  fields,
  activeField,
  reducedMotion,
}: {
  fields: NonNullable<MonitorBrowserPage["fields"]>;
  activeField?: string;
  reducedMotion: boolean;
}) {
  return (
    <dl className="m-0 mt-4 flex flex-col gap-1.5 text-xs">
      {fields.map((f) => {
        const active = activeField === f.label;
        return (
          <div
            key={f.label}
            className={cn(
              "grid grid-cols-[88px_minmax(0,1fr)] items-center gap-2 rounded-md px-2 py-1 transition-colors duration-200",
              active && "bg-info-soft/35 ring-1 ring-signal/55",
            )}
          >
            <dt className="m-0 truncate text-muted-foreground">{f.label}</dt>
            <dd className="m-0 flex items-center gap-0.5 truncate font-medium text-foreground">
              <span className="truncate">{f.value}</span>
              {active && !reducedMotion ? (
                <span
                  aria-hidden="true"
                  className="inline-block h-3 w-[1.5px] shrink-0 animate-pulse bg-signal"
                />
              ) : null}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

export function BuiltinBrowserCanvas({
  page,
  reducedMotion,
}: {
  page: MonitorBrowserPage;
  reducedMotion: boolean;
}) {
  return (
    <div className="grid h-full grid-cols-1 divide-y divide-border/60 @[540px]/wm:grid-cols-[1.28fr_0.92fr] @[540px]/wm:divide-x @[540px]/wm:divide-y-0">
      <motion.div
        key={page.heading}
        initial={reducedMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col justify-center px-6 py-5"
      >
        <div className="mb-2 flex items-center justify-center gap-1" aria-hidden="true">
          <span className="h-0.5 w-3 rounded-full bg-foreground" />
          <span className="h-0.5 w-3 rounded-full bg-foreground" />
          <span className="h-0.5 w-3 rounded-full bg-foreground" />
        </div>
        <h3 className="m-0 text-center text-base leading-6 font-semibold tracking-tight text-foreground">
          {page.heading}
        </h3>
        {page.subtitle ? (
          <p className="m-0 mt-1 text-center text-xs text-muted-foreground">{page.subtitle}</p>
        ) : null}
        {page.fields && page.fields.length > 0 ? (
          <WmPageFieldList
            fields={page.fields}
            activeField={page.activeField}
            reducedMotion={reducedMotion}
          />
        ) : null}
        {page.primaryCta ? (
          <div className="mt-4 flex h-8 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 text-xs font-medium text-primary-foreground">
            <span>{page.primaryCta}</span>
            <ArrowRight size={13} strokeWidth={1.8} aria-hidden="true" />
          </div>
        ) : null}
      </motion.div>
      <BuiltinDraftPreview page={page} />
    </div>
  );
}
