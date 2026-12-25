"use client";

import { cn } from "@matt-ui/utils";
import { ArrowLeftRight, Check, ChevronRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { DefaultAppIcon } from "./integration-picker.a-defaults.js";
import { IntegrationTileBadge } from "./integration-picker.b-list.js";
import type {
  IntegrationActionMode,
  IntegrationItem,
  IntegrationPickerLabels,
} from "./integration-picker.types.js";
import {
  ipBanner,
  ipConnectPrimaryBtn,
  ipDetailPane,
  ipExploreBtn,
  ipFooter,
  ipKbd,
  ipSwitchTrack,
} from "./integration-picker.variants.js";

const RINGS = [
  "size-[90px] border-border/65",
  "size-[146px] border-border/50",
  "size-[202px] border-border/35",
] as const;

export interface IntegrationDetailPaneProps {
  item: IntegrationItem | null;
  connected: boolean;
  appName: string;
  appIcon?: ReactNode;
  action: IntegrationActionMode;
  labels: IntegrationPickerLabels;
  reducedMotion: boolean;
  onToggle: (id: string) => void;
  onExplore?: (id: string) => void;
}

type ActiveDetailProps = Omit<IntegrationDetailPaneProps, "item"> & { item: IntegrationItem };

function BannerRings({ connected, reducedMotion }: { connected: boolean; reducedMotion: boolean }) {
  return (
    <>
      {RINGS.map((cls) => (
        <span
          key={cls}
          aria-hidden="true"
          className={cn("pointer-events-none absolute rounded-full border", cls)}
        />
      ))}
      {connected &&
        (reducedMotion ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute size-[118px] rounded-full border border-signal/30"
          />
        ) : (
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute size-[90px] rounded-full border border-signal/35"
            initial={{ scale: 0.9, opacity: 0.45 }}
            animate={{ scale: 2.25, opacity: 0 }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeOut" }}
          />
        ))}
    </>
  );
}

function ConnectionBanner({ item, connected, appIcon, reducedMotion }: ActiveDetailProps) {
  const spring = reducedMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 380, damping: 28 };
  const fade = reducedMotion ? { duration: 0 } : { duration: 0.16, ease: "easeOut" as const };
  return (
    <div data-slot="integration-picker-banner" className={ipBanner}>
      <BannerRings connected={connected} reducedMotion={reducedMotion} />
      <div className="relative z-10 flex items-center gap-3.5">
        <span
          aria-hidden="true"
          className="inline-grid size-11 shrink-0 place-items-center rounded-xl bg-foreground text-background shadow-xs"
        >
          <span className="inline-flex size-5 items-center justify-center">
            {appIcon ?? <DefaultAppIcon />}
          </span>
        </span>
        <motion.span
          aria-hidden="true"
          animate={{ rotate: connected ? 180 : 0 }}
          transition={spring}
          className={cn(
            "inline-flex size-6 items-center justify-center transition-colors",
            connected ? "text-signal" : "text-muted-foreground",
          )}
        >
          <ArrowLeftRight className="size-4" />
        </motion.span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={item.id}
            initial={reducedMotion ? false : { opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0, scale: 0.92 }}
            transition={fade}
          >
            <IntegrationTileBadge item={item} size="lg" />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function DetailHeader(p: ActiveDetailProps) {
  const thumbMove = p.reducedMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 520, damping: 34 };
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h3 className="m-0 truncate text-sm leading-snug font-semibold text-foreground">
          {p.appName} + {p.item.name}
        </h3>
        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-muted-foreground">{p.item.domain}</span>
          {p.connected && (
            <span className="inline-flex items-center rounded-md bg-success-soft px-1.5 py-0.5 text-[11px] font-medium text-success">
              {p.labels.connectedBadge}
            </span>
          )}
        </div>
      </div>
      {p.action === "explore" && (
        <button
          type="button"
          role="switch"
          aria-checked={p.connected}
          aria-label={p.labels.toggleAria(p.item.name)}
          onClick={() => p.onToggle(p.item.id)}
          className={cn(ipSwitchTrack, p.connected ? "bg-signal" : "bg-border-strong")}
        >
          <motion.span
            aria-hidden="true"
            animate={{ x: p.connected ? 14 : 0 }}
            transition={thumbMove}
            className="block size-3.5 rounded-full bg-card shadow-xs"
          />
        </button>
      )}
    </div>
  );
}

function DetailAction(p: ActiveDetailProps) {
  if (p.action === "connect") {
    return (
      <button
        type="button"
        onClick={() => p.onToggle(p.item.id)}
        className={p.connected ? ipExploreBtn : ipConnectPrimaryBtn}
      >
        {p.connected ? p.labels.disconnectAction : p.labels.connectAction}
      </button>
    );
  }
  return (
    <button type="button" onClick={() => p.onExplore?.(p.item.id)} className={ipExploreBtn}>
      <span>{p.labels.exploreAction}</span>
      <ChevronRight className="size-3.5 text-muted-foreground" aria-hidden="true" />
    </button>
  );
}

export function IntegrationDetailPane(p: IntegrationDetailPaneProps) {
  if (!p.item) {
    return (
      <div
        data-slot="integration-picker-detail"
        className="grid min-h-[200px] place-items-center p-4 text-center text-xs text-muted-foreground"
      >
        <p className="m-0">{p.labels.emptySelection}</p>
      </div>
    );
  }
  const active: ActiveDetailProps = { ...p, item: p.item };
  return (
    <div data-slot="integration-picker-detail" className={ipDetailPane}>
      <ConnectionBanner {...active} />
      <div aria-live="polite" className="mt-3.5 flex flex-1 flex-col">
        <DetailHeader {...active} />
        <p className="mt-3 mb-0 text-[13px] leading-relaxed text-muted-foreground">
          {p.item.description}
        </p>
        <ul className="mt-3 mb-0 grid list-none gap-1.5 p-0 text-[12.5px] text-foreground/90">
          {p.item.features.map((feature) => (
            <li key={feature} className="flex items-start gap-2">
              <Check
                className="mt-0.5 size-3.5 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
        <div className="mt-auto pt-3.5">
          <DetailAction {...active} />
        </div>
      </div>
    </div>
  );
}

export function IntegrationFooterBar({
  connectedCount,
  totalCount,
  labels,
}: {
  connectedCount: number;
  totalCount: number;
  labels: IntegrationPickerLabels;
}) {
  return (
    <div data-slot="integration-picker-footer" className={ipFooter}>
      <output className="inline-flex items-center gap-2 text-xs text-muted-foreground">
        <span aria-hidden="true" className="size-1.5 shrink-0 rounded-[2px] bg-kept" />
        <span className="font-mono tabular-nums">
          {labels.connectedCount(connectedCount, totalCount)}
        </span>
      </output>
      <span className="hidden items-center gap-2.5 text-[11px] text-muted-foreground @min-[28rem]/ip:inline-flex">
        <span className="inline-flex items-center gap-1">
          <kbd className={ipKbd}>↑</kbd>
          <kbd className={ipKbd}>↓</kbd>
          <span>{labels.moveHint}</span>
        </span>
        <span className="inline-flex items-center gap-1">
          <kbd className={ipKbd}>↵</kbd>
          <span>{labels.switchHint}</span>
        </span>
      </span>
    </div>
  );
}
