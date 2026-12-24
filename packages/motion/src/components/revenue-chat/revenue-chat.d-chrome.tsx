import { BarChart3 } from "lucide-react";
import { motion } from "motion/react";
import { normalizeRcQuote, RCB_PIXEL_MARK } from "./revenue-chat.a-model.js";
import type { RevenueUserTurn } from "./revenue-chat.types.js";

export function RevenuePixelMark({
  busy,
  reducedMotion,
}: {
  busy: boolean;
  reducedMotion: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      data-rcb-mark=""
      data-busy={busy ? "true" : undefined}
      className="mt-1 grid size-4 shrink-0 grid-cols-3 place-items-center gap-[1.5px]"
    >
      {RCB_PIXEL_MARK.map((lit, idx) => {
        const delay = (Math.floor(idx / 3) + (idx % 3)) * 0.12;
        if (!lit) return <span key={idx} className="block size-[3px] rounded-[0.75px]" />;
        if (!busy || reducedMotion) {
          return <span key={idx} className="block size-[3px] rounded-[0.75px] bg-palette-blue" />;
        }
        return (
          <motion.span
            key={idx}
            animate={{ opacity: [0.22, 1, 0.22] }}
            transition={{ duration: 1.2, repeat: Infinity, delay, ease: "easeInOut" }}
            className="block size-[3px] rounded-[0.75px] bg-palette-blue"
          />
        );
      })}
    </span>
  );
}

export function RevenueThinkingRow({
  label,
  reducedMotion,
}: {
  label: string;
  reducedMotion: boolean;
}) {
  return (
    <div data-rcb-thinking="" aria-live="polite" className="flex items-start gap-3">
      <RevenuePixelMark busy reducedMotion={reducedMotion} />
      <motion.span
        animate={reducedMotion ? undefined : { opacity: [0.45, 0.95, 0.45] }}
        transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
        className="text-[13.5px] leading-[22px] text-muted-foreground"
      >
        {label}
      </motion.span>
    </div>
  );
}

export function RevenueUserBubble({
  turn,
  reducedMotion,
}: {
  turn: RevenueUserTurn;
  reducedMotion: boolean;
}) {
  const quote = normalizeRcQuote(turn.quote);
  return (
    <motion.div
      data-rcb-turn="user"
      initial={reducedMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
      className="flex flex-col items-end gap-1"
    >
      {quote ? (
        <div
          data-rcb-quote=""
          className="inline-flex max-w-[85%] items-center gap-1.5 rounded-lg bg-info-soft/75 py-1 pr-2.5 pl-2 text-[12.5px] leading-[18px] text-info shadow-[inset_2px_0_0_var(--ui-signal)]"
        >
          <BarChart3 size={12} strokeWidth={1.8} aria-hidden="true" className="shrink-0" />
          <span className="truncate font-medium">
            {quote.detail ? `${quote.label} · ${quote.detail}` : quote.label}
          </span>
        </div>
      ) : null}
      <div className="max-w-[80%] rounded-2xl bg-foreground/[0.05] px-3.5 py-[9px] text-[14px] leading-[21px] text-foreground">
        {turn.text}
      </div>
    </motion.div>
  );
}
