"use client";

import { cn } from "@matt-ui/utils";
import { AnimatePresence, motion } from "motion/react";
import type { AiAgentActivityDetails, AiAgentActivityLabels } from "./ai-agent-activity.types.js";
import { ACTIVITY_COLLAPSE_TRANSITION, ACTIVITY_FOCUS_RING } from "./ai-agent-activity.variants.js";

const formatPayload = (value: string | Record<string, unknown>) =>
  typeof value === "string" ? value : JSON.stringify(value, null, 2);

const PayloadBlock = ({
  label,
  body,
  mono = false,
}: {
  label: string;
  body: string;
  mono?: boolean;
}) => (
  <div className="overflow-hidden rounded-xl border border-solid border-border/80 bg-muted/30">
    <div className="border-b border-solid border-border/70 bg-muted/45 px-3 py-1 font-mono text-[10.5px] font-medium text-muted-foreground">
      {label}
    </div>
    <pre
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={cn(
        "m-0 overflow-x-auto px-3 py-2 text-xs leading-relaxed text-foreground select-text",
        ACTIVITY_FOCUS_RING,
        mono ? "font-mono text-[11.5px]" : "font-sans whitespace-pre-wrap",
      )}
    >
      <code>{body}</code>
    </pre>
  </div>
);

const MetadataChips = ({ metadata }: { metadata?: Record<string, string | number | boolean> }) => {
  const entries = metadata ? Object.entries(metadata) : [];
  if (entries.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5 pt-0.5">
      {entries.map(([k, v]) => (
        <span
          key={k}
          className="inline-flex items-center gap-1 rounded-full border border-solid border-border/75 bg-background px-2.5 py-0.5 font-mono text-[10.5px] text-muted-foreground"
        >
          <span>{k}</span>
          <span className="font-medium text-foreground">{String(v)}</span>
        </span>
      ))}
    </div>
  );
};

const DrawerBody = ({
  details,
  metadata,
  labels,
}: {
  details?: AiAgentActivityDetails;
  metadata?: Record<string, string | number | boolean>;
  labels: AiAgentActivityLabels;
}) => (
  <div data-slot="ai-agent-activity-details" className="flex flex-col gap-2 pt-1.5">
    {details?.input && (
      <PayloadBlock label={labels.inputLabel} body={formatPayload(details.input)} mono />
    )}
    {details?.codeSnippet && (
      <PayloadBlock label={details.language || labels.codeLabel} body={details.codeSnippet} mono />
    )}
    {details?.output && (
      <PayloadBlock label={labels.outputLabel} body={formatPayload(details.output)} />
    )}
    <MetadataChips metadata={metadata} />
  </div>
);

export const ActivityDetailsDrawer = ({
  open,
  details,
  metadata,
  reduced,
  labels,
}: {
  open: boolean;
  details?: AiAgentActivityDetails;
  metadata?: Record<string, string | number | boolean>;
  reduced: boolean | null;
  labels: AiAgentActivityLabels;
}) => (
  <AnimatePresence initial={false}>
    {open && (details || metadata) && (
      <motion.div
        initial={reduced ? false : { opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: "auto" }}
        exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
        transition={reduced ? { duration: 0 } : ACTIVITY_COLLAPSE_TRANSITION}
        className="mt-1.5 overflow-hidden"
      >
        <DrawerBody details={details} metadata={metadata} labels={labels} />
      </motion.div>
    )}
  </AnimatePresence>
);
