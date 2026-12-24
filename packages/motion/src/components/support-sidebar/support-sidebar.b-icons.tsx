import { cn } from "@matt-ui/utils";
import {
  AtSign,
  CircleDot,
  Clock,
  Globe,
  Hourglass,
  Inbox,
  MessageSquare,
  Phone,
  User,
} from "lucide-react";
import { motion } from "motion/react";
import { isValidElement, type ReactNode } from "react";
import {
  parseSupportPresence,
  SPS_AGENT_MARK,
  supportInitials,
} from "./support-sidebar.a-model.js";
import type { SupportItem, SupportNavIcon, SupportTileTone } from "./support-sidebar.types.js";
import { spsPresenceDotClass } from "./support-sidebar.variants.js";

export function SupportWorkspaceLogo({ logo }: { logo?: ReactNode }) {
  if (logo) return <>{logo}</>;
  return (
    <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <rect x="1.5" y="1.5" width="4.5" height="4.5" rx="1.2" fill="currentColor" />
      <rect x="8" y="1.5" width="4.5" height="4.5" rx="1.2" fill="currentColor" opacity="0.45" />
      <rect x="1.5" y="8" width="4.5" height="4.5" rx="1.2" fill="currentColor" opacity="0.7" />
      <rect x="8" y="8" width="4.5" height="4.5" rx="1.2" fill="currentColor" />
    </svg>
  );
}

function SupportAgentMark({ busy, reducedMotion }: { busy: boolean; reducedMotion: boolean }) {
  return (
    <span
      aria-hidden="true"
      data-sps-agent=""
      data-busy={busy ? "true" : undefined}
      className="grid shrink-0 grid-cols-3 gap-[1.5px]"
    >
      {SPS_AGENT_MARK.map((lit, idx) => {
        const delay = (Math.floor(idx / 3) + (idx % 3)) * 0.13;
        if (!lit) return <span key={idx} className="block size-[3px] rounded-[0.75px]" />;
        if (!busy || reducedMotion) {
          return <span key={idx} className="block size-[3px] rounded-[0.75px] bg-palette-blue" />;
        }
        return (
          <motion.span
            key={idx}
            animate={{ opacity: [0.28, 1, 0.28] }}
            transition={{ duration: 1.25, repeat: Infinity, delay, ease: "easeInOut" }}
            className="block size-[3px] rounded-[0.75px] bg-palette-blue"
          />
        );
      })}
    </span>
  );
}

function SupportChannelGlyph({ tone }: { tone: SupportTileTone }) {
  if (tone === "mail") {
    return (
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
        <rect x="1.2" y="2.4" width="9.6" height="7.2" rx="1.5" className="fill-palette-red/18" />
        <path
          d="M1.8 3.2L6 6.4L10.2 3.2"
          stroke="var(--ui-palette-red)"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (tone === "chat") {
    return (
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
        <circle cx="4" cy="4" r="1.7" fill="var(--ui-palette-cyan)" />
        <circle cx="8" cy="4" r="1.7" fill="var(--ui-palette-green)" />
        <circle cx="4" cy="8" r="1.7" fill="var(--ui-palette-pink)" />
        <circle cx="8" cy="8" r="1.7" fill="var(--ui-palette-amber)" />
      </svg>
    );
  }
  if (tone === "crm") {
    return (
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
        <circle cx="6" cy="6" r="2.2" fill="var(--ui-palette-orange)" />
        <circle cx="9.6" cy="2.8" r="1.4" fill="var(--ui-palette-amber)" />
        <circle cx="2.6" cy="9.2" r="1.4" fill="var(--ui-palette-orange)" />
        <path
          d="M7.5 4.6L8.7 3.6M4.5 7.4L3.5 8.3"
          stroke="var(--ui-palette-orange)"
          strokeWidth="1.1"
        />
      </svg>
    );
  }
  if (tone === "phone")
    return <Phone size={11} strokeWidth={1.9} aria-hidden="true" className="text-palette-green" />;
  return <Globe size={11} strokeWidth={1.9} aria-hidden="true" className="text-palette-blue" />;
}

function SupportIconGlyph({ icon }: { icon?: SupportNavIcon | ReactNode }) {
  if (isValidElement(icon)) return icon;
  const p = { size: 15, strokeWidth: 1.6, "aria-hidden": true as const };
  if (icon === "user") return <User {...p} />;
  if (icon === "mentions") return <AtSign {...p} />;
  if (icon === "chat") return <MessageSquare {...p} />;
  if (icon === "open") return <CircleDot {...p} />;
  if (icon === "snoozed") return <Clock {...p} />;
  if (icon === "waiting") return <Hourglass {...p} />;
  return <Inbox {...p} />;
}

function SupportPersonLeading({ item }: { item: SupportItem }) {
  const presence = parseSupportPresence(item.person?.presence);
  return (
    <span className="relative inline-flex size-5 shrink-0 items-center justify-center">
      {item.person?.avatar ? (
        <img
          src={item.person.avatar}
          alt=""
          className="size-5 rounded-full object-cover ring-1 ring-border"
        />
      ) : (
        <span
          aria-hidden="true"
          className="inline-flex size-5 items-center justify-center rounded-full bg-secondary text-[10px] font-medium text-foreground ring-1 ring-border"
        >
          {supportInitials(item.label)}
        </span>
      )}
      {presence ? (
        <span
          aria-hidden="true"
          data-presence={presence}
          className={spsPresenceDotClass(presence)}
        />
      ) : null}
    </span>
  );
}

export function SupportRowLeading({
  item,
  active,
  reducedMotion,
}: {
  item: SupportItem;
  active: boolean;
  reducedMotion: boolean;
}) {
  if (item.person) return <SupportPersonLeading item={item} />;
  if (item.tile) {
    return (
      <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-[6px] bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)]">
        <SupportChannelGlyph tone={item.tile} />
      </span>
    );
  }
  return (
    <span
      className={cn(
        "inline-flex size-4 shrink-0 items-center justify-center",
        active ? "text-foreground" : "text-muted-foreground group-hover:text-foreground",
      )}
    >
      {item.agent ? (
        <SupportAgentMark busy={Boolean(item.busy)} reducedMotion={reducedMotion} />
      ) : (
        <SupportIconGlyph icon={item.icon} />
      )}
    </span>
  );
}
