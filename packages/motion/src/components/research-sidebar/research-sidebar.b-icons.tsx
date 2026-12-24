import { Bell, BookOpen, ClipboardList, FileText, Folder, Globe, Network } from "lucide-react";
import { motion } from "motion/react";
import { isValidElement, type ReactNode } from "react";
import { RSB_AGENT_MARK, RSB_PRIMARY_MARK } from "./research-sidebar.a-model.js";
import type { ResearchNavIcon, ResearchSourceTone } from "./research-sidebar.types.js";

export function ResearchBrandLogo({ logo }: { logo?: ReactNode }) {
  if (logo) return <>{logo}</>;
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect x="1.5" y="1.5" width="17" height="17" rx="4.5" fill="currentColor" />
      <rect x="5" y="5" width="4" height="4" rx="1" fill="var(--ui-background)" />
      <rect x="11" y="5" width="4" height="4" rx="1" fill="var(--ui-background)" opacity="0.5" />
      <rect x="5" y="11" width="4" height="4" rx="1" fill="var(--ui-background)" opacity="0.5" />
      <rect x="11" y="11" width="4" height="4" rx="1" fill="var(--ui-background)" />
    </svg>
  );
}

export function ResearchPixelMark({
  tone,
  busy,
  reducedMotion,
}: {
  tone: "primary" | "agent";
  busy: boolean;
  reducedMotion: boolean;
}) {
  const pattern = tone === "primary" ? RSB_PRIMARY_MARK : RSB_AGENT_MARK;
  const litClass = tone === "primary" ? "bg-primary-foreground" : "bg-palette-blue";
  return (
    <span
      aria-hidden="true"
      data-rsb-mark={tone}
      data-busy={busy ? "true" : undefined}
      className="grid shrink-0 grid-cols-3 gap-[1.5px]"
    >
      {pattern.map((lit, idx) => {
        const delay = (Math.floor(idx / 3) + (idx % 3)) * 0.13;
        if (!lit) return <span key={idx} className="block size-[3px] rounded-[0.75px]" />;
        if (!busy || reducedMotion) {
          return <span key={idx} className={`block size-[3px] rounded-[0.75px] ${litClass}`} />;
        }
        return (
          <motion.span
            key={idx}
            animate={{ opacity: [0.28, 1, 0.28] }}
            transition={{ duration: 1.25, repeat: Infinity, delay, ease: "easeInOut" }}
            className={`block size-[3px] rounded-[0.75px] ${litClass}`}
          />
        );
      })}
    </span>
  );
}

export function ResearchNavGlyph({
  icon,
  agent,
  busy,
  reducedMotion,
}: {
  icon?: ResearchNavIcon | ReactNode;
  agent?: boolean;
  busy?: boolean;
  reducedMotion: boolean;
}) {
  if (agent)
    return <ResearchPixelMark tone="agent" busy={Boolean(busy)} reducedMotion={reducedMotion} />;
  if (isValidElement(icon)) return icon;
  const p = { size: 15, strokeWidth: 1.6, "aria-hidden": true as const };
  if (icon === "projects") return <Folder {...p} />;
  if (icon === "alerts") return <Bell {...p} />;
  if (icon === "notes") return <FileText {...p} />;
  if (icon === "board") return <Network {...p} />;
  if (icon === "survey") return <ClipboardList {...p} />;
  return <BookOpen {...p} />;
}

export function ResearchSourceGlyph({
  tone = "brand",
  icon,
}: {
  tone?: ResearchSourceTone;
  icon?: ReactNode;
}) {
  if (icon) return <>{icon}</>;
  if (tone === "papers") {
    return (
      <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
        <circle cx="7" cy="7" r="4.8" stroke="var(--ui-palette-red)" strokeWidth="1.5" />
        <circle cx="7" cy="7" r="2" fill="var(--ui-palette-pink)" />
      </svg>
    );
  }
  if (tone === "web") {
    return <Globe size={13} strokeWidth={1.7} aria-hidden="true" className="text-palette-blue" />;
  }
  if (tone === "dataset") {
    return (
      <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
        <rect
          x="2"
          y="2.5"
          width="10"
          height="9"
          rx="2"
          fill="var(--ui-palette-teal)"
          opacity="0.22"
        />
        <path
          d="M4.5 5.5H9.5M4.5 8.5H8"
          stroke="var(--ui-palette-teal)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="4.5" height="4.5" rx="1" fill="currentColor" />
      <rect x="7.5" y="7.5" width="4.5" height="4.5" rx="1" fill="currentColor" />
      <rect x="7.5" y="2" width="4.5" height="4.5" rx="1" fill="currentColor" opacity="0.35" />
    </svg>
  );
}
