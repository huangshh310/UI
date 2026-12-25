"use client";

import { Globe, Inbox, Mail, MessageCircle, Phone, type LucideIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import {
  formatHandoffTicket,
  inferHandoffChannelKind,
  resolveHandoffButtonText,
} from "./handoff-request.a-model.js";
import { HandoffAvatarStack } from "./handoff-request.b-faces.js";
import type {
  HandoffActionPhase,
  HandoffChannelKind,
  HandoffRequestData,
  HandoffRequestLabels,
  HandoffRequestSurface,
} from "./handoff-request.types.js";
import { HOQ_CLS, HOQ_EASE, hoqActionBtnClass, hoqCardClass } from "./handoff-request.variants.js";

const CHANNEL_ICON_MAP: Record<HandoffChannelKind, LucideIcon> = {
  email: Mail,
  chat: MessageCircle,
  phone: Phone,
  web: Globe,
  ticket: Inbox,
};

function HandoffTopicGlyph({ icon }: { icon?: ReactNode }) {
  if (icon) {
    return (
      <span className={HOQ_CLS.topicIconWrap} aria-hidden="true">
        {icon}
      </span>
    );
  }
  return (
    <svg
      width={14}
      height={14}
      viewBox="0 0 14 14"
      aria-hidden="true"
      data-slot="hoq-topic-icon"
      className="block size-3.5 shrink-0"
    >
      <path
        d="M2.5 3.1A1.6 1.6 0 0 1 4.1 1.5h5.8a1.6 1.6 0 0 1 1.6 1.6v4.8a1.6 1.6 0 0 1-1.6 1.6H6.15L3.6 11.75a.55.55 0 0 1-.91-.41V9.5h-.19A1.6 1.6 0 0 1 2.5 7.9V3.1Z"
        fill="currentColor"
      />
      <rect x={4.6} y={4.2} width={4.8} height={1.05} rx={0.5} fill="var(--ui-card)" />
      <rect x={4.6} y={6.25} width={3.2} height={1.05} rx={0.5} fill="var(--ui-card)" />
    </svg>
  );
}

function HandoffChannelGlyph({
  channel,
  channelKind,
  channelIcon,
}: {
  channel?: string;
  channelKind?: HandoffChannelKind;
  channelIcon?: ReactNode;
}) {
  if (channelIcon) {
    return (
      <span className={HOQ_CLS.channelIcon} aria-hidden="true">
        {channelIcon}
      </span>
    );
  }
  const Icon = CHANNEL_ICON_MAP[inferHandoffChannelKind(channel, channelKind)];
  return (
    <span className={HOQ_CLS.channelIcon} aria-hidden="true">
      <Icon size={13} strokeWidth={1.9} />
    </span>
  );
}

function HandoffSpinnerSvg() {
  return (
    <svg
      width={12}
      height={12}
      viewBox="0 0 12 12"
      aria-hidden="true"
      data-slot="hoq-spinner"
      className="block size-3 shrink-0"
    >
      <circle
        cx={6}
        cy={6}
        r={4.25}
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.25}
        strokeWidth={1.6}
      />
      <circle
        cx={6}
        cy={6}
        r={4.25}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeDasharray="8 20"
        data-slot="hoq-spin"
      />
    </svg>
  );
}

function HandoffTimerLabel({
  isTaken,
  formattedTime,
  labels,
  reducedMotion,
}: {
  isTaken: boolean;
  formattedTime: string;
  labels: HandoffRequestLabels;
  reducedMotion: boolean;
}) {
  const prefix = isTaken ? labels.takenPrefix : labels.waitingPrefix;
  return (
    <span className={HOQ_CLS.timerTrack} data-slot="hoq-timer">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={isTaken ? "taken" : "waiting"}
          initial={reducedMotion ? false : { opacity: 0, y: 4, filter: "blur(3px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4, filter: "blur(3px)" }}
          transition={{ duration: reducedMotion ? 0 : 0.2, ease: HOQ_EASE }}
          className={HOQ_CLS.timerText}
        >
          {prefix} {formattedTime}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function HandoffChannelMeta({ data }: { data: HandoffRequestData }) {
  const ticketText = formatHandoffTicket(data.ticket);
  return (
    <>
      {data.channel || data.channelIcon ? (
        <span
          data-slot="hoq-channel"
          aria-label={data.channel}
          title={data.channel}
          className={HOQ_CLS.channelGroup}
        >
          <HandoffChannelGlyph
            channel={data.channel}
            channelKind={data.channelKind}
            channelIcon={data.channelIcon}
          />
          {data.channel ? <span className={HOQ_CLS.channelText}>{data.channel}</span> : null}
        </span>
      ) : null}
      {ticketText ? (
        <span data-slot="hoq-ticket" className={HOQ_CLS.ticketText}>
          {ticketText}
        </span>
      ) : null}
    </>
  );
}

function HandoffActionButton({
  phase,
  labels,
  onAction,
}: {
  phase: HandoffActionPhase;
  labels: HandoffRequestLabels;
  onAction: () => void;
}) {
  const busy = phase === "joining" || phase === "leaving";
  const isPrimary = phase === "waiting" || phase === "joining";
  return (
    <button
      type="button"
      data-slot="hoq-action-btn"
      data-phase={phase}
      aria-busy={busy || undefined}
      aria-disabled={busy || undefined}
      onClick={onAction}
      className={hoqActionBtnClass(isPrimary, busy)}
    >
      {busy ? <HandoffSpinnerSvg /> : null}
      <span>{resolveHandoffButtonText(phase, labels)}</span>
    </button>
  );
}

export interface HandoffRequestViewProps {
  data: HandoffRequestData;
  surface: HandoffRequestSurface;
  isTaken: boolean;
  phase: HandoffActionPhase;
  formattedTime: string;
  announcement: string;
  labels: HandoffRequestLabels;
  reducedMotion: boolean;
  onAction: () => void;
}

export function HandoffRequestView(p: HandoffRequestViewProps) {
  const topicText = p.data.topic?.trim() || p.labels.defaultTopic;
  return (
    <section aria-label={p.data.customer} data-slot="hoq-card" className={hoqCardClass(p.surface)}>
      <div className={HOQ_CLS.topRow}>
        <span data-slot="hoq-topic" className={HOQ_CLS.topicPill}>
          <HandoffTopicGlyph icon={p.data.topicIcon} />
          <span className="truncate">{topicText}</span>
        </span>
        <HandoffAvatarStack
          agents={p.data.agents ?? []}
          isTaken={p.isTaken}
          labels={p.labels}
          reducedMotion={p.reducedMotion}
        />
      </div>
      <div className={HOQ_CLS.middleRow}>
        <h3 data-slot="hoq-customer" className={HOQ_CLS.customerName}>
          {p.data.customer}
        </h3>
      </div>
      <div className={HOQ_CLS.bottomRow}>
        <div className={HOQ_CLS.metaGroup}>
          <HandoffTimerLabel
            isTaken={p.isTaken}
            formattedTime={p.formattedTime}
            labels={p.labels}
            reducedMotion={p.reducedMotion}
          />
          <HandoffChannelMeta data={p.data} />
        </div>
        <HandoffActionButton phase={p.phase} labels={p.labels} onAction={p.onAction} />
      </div>
      <output className="sr-only" aria-live="polite">
        {p.announcement}
      </output>
    </section>
  );
}
