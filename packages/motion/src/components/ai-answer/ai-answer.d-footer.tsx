"use client";

import { Check, ChevronRight, Copy, RotateCw, ThumbsDown, ThumbsUp } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type {
  AiAnswerFeedback,
  AiAnswerLabels,
  AnswerFollowUpsProps,
  AnswerFooterProps,
} from "./ai-answer.types.js";
import { ANS_CLS } from "./ai-answer.variants.js";

export function AnswerFollowUps({ followUps, labels, onFollowUp }: AnswerFollowUpsProps) {
  if (followUps.length === 0) return null;
  return (
    <section
      data-slot="ans-followups"
      aria-label={labels.followUpsHeading}
      className={ANS_CLS.followUpsSection}
    >
      <h4 className={ANS_CLS.followUpsHeading}>{labels.followUpsHeading}</h4>
      <div>
        {followUps.map((question) => (
          <button
            key={question}
            type="button"
            data-slot="ans-followup-btn"
            onClick={() => onFollowUp?.(question)}
            className={ANS_CLS.followUpBtn}
          >
            <span className="min-w-0 flex-1">{question}</span>
            <ChevronRight
              size={14}
              strokeWidth={1.8}
              aria-hidden="true"
              className={ANS_CLS.followUpArrow}
            />
          </button>
        ))}
      </div>
    </section>
  );
}

interface FeedbackDrawerProps {
  open: boolean;
  reasons: readonly string[];
  reducedMotion: boolean;
  promptLabel: string;
  onSelectReason: (reason: string) => void;
}

function FeedbackReasonDrawer({
  open,
  reasons,
  reducedMotion,
  promptLabel,
  onSelectReason,
}: FeedbackDrawerProps) {
  return (
    <AnimatePresence initial={false}>
      {open ? (
        <motion.div
          key="reason-tray"
          data-slot="ans-feedback-drawer"
          initial={reducedMotion ? false : { opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={reducedMotion ? undefined : { opacity: 0, height: 0 }}
          transition={reducedMotion ? { duration: 0 } : { duration: 0.18, ease: "easeOut" }}
          className="overflow-hidden"
        >
          <div aria-label={promptLabel} className={ANS_CLS.reasonTray}>
            {reasons.map((reason) => (
              <button
                key={reason}
                type="button"
                data-slot="ans-feedback-reason"
                onClick={() => onSelectReason(reason)}
                className={ANS_CLS.reasonPill}
              >
                {reason}
              </button>
            ))}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

interface FooterActionButtonsProps {
  copied: boolean;
  feedback: AiAnswerFeedback | null;
  labels: AiAnswerLabels;
  onCopy: () => void;
  onRegenerate?: () => void;
  onThumbUp: () => void;
  onThumbDown: () => void;
}

function FooterActionButtons(p: FooterActionButtonsProps) {
  return (
    <div className="flex items-center gap-0.5">
      <button
        type="button"
        data-slot="ans-copy-btn"
        aria-label={p.labels.copy}
        onClick={p.onCopy}
        className={ANS_CLS.actionBtn}
      >
        {p.copied ? (
          <Check size={14} strokeWidth={2.2} aria-hidden="true" className="text-success" />
        ) : (
          <Copy size={14} strokeWidth={1.8} aria-hidden="true" />
        )}
      </button>
      <button
        type="button"
        data-slot="ans-regen-btn"
        aria-label={p.labels.regenerate}
        onClick={p.onRegenerate}
        className={ANS_CLS.actionBtn}
      >
        <RotateCw size={14} strokeWidth={1.8} aria-hidden="true" />
      </button>
      <button
        type="button"
        data-slot="ans-up-btn"
        aria-label={p.labels.helpful}
        aria-pressed={p.feedback === "up"}
        onClick={p.onThumbUp}
        className={ANS_CLS.actionBtn}
      >
        <ThumbsUp size={14} strokeWidth={1.8} aria-hidden="true" />
      </button>
      <button
        type="button"
        data-slot="ans-down-btn"
        aria-label={p.labels.notHelpful}
        aria-pressed={p.feedback === "down"}
        onClick={p.onThumbDown}
        className={ANS_CLS.actionBtn}
      >
        <ThumbsDown size={14} strokeWidth={1.8} aria-hidden="true" />
      </button>
    </div>
  );
}

function useCopyStatus(plainText: string, onCopy?: (text: string) => void) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);
  const handleCopy = () => {
    navigator.clipboard?.writeText(plainText).catch(() => {});
    onCopy?.(plainText);
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1800);
  };
  return { copied, handleCopy };
}

function useFeedbackState(onFeedback?: (rating: AiAnswerFeedback, reason?: string) => void) {
  const [rating, setRating] = useState<AiAnswerFeedback | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const onThumbUp = () => {
    const next = rating === "up" ? null : "up";
    setRating(next);
    setDrawerOpen(false);
    setSubmitted(next === "up");
    if (next === "up") onFeedback?.("up");
  };

  const onThumbDown = () => {
    const closing = rating === "down" && drawerOpen;
    setRating(closing ? null : "down");
    setDrawerOpen(!closing);
    if (closing) setSubmitted(false);
  };

  const onSelectReason = (reason: string) => {
    setRating("down");
    setDrawerOpen(false);
    setSubmitted(true);
    onFeedback?.("down", reason);
  };

  return { rating, drawerOpen, submitted, onThumbUp, onThumbDown, onSelectReason };
}

function StopStreamButton({ label, onStop }: { label: string; onStop: () => void }) {
  return (
    <button type="button" data-slot="ans-stop-btn" onClick={onStop} className={ANS_CLS.stopBtn}>
      <span className="inline-block size-[8px] rounded-[1.5px] bg-current" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}

function resolveStatusText(
  copied: boolean,
  submitted: boolean,
  phase: AnswerFooterProps["phase"],
  durationText: string | undefined,
  labels: AiAnswerLabels,
): string {
  if (copied) return labels.copied;
  if (submitted) return labels.thanksFeedback;
  if (phase === "stopped") return labels.stoppedStatus;
  return durationText ?? labels.defaultDuration;
}

export function AnswerFooter(p: AnswerFooterProps) {
  const { copied, handleCopy } = useCopyStatus(p.plainText, p.onCopy);
  const fb = useFeedbackState(p.onFeedback);
  const isStreaming = p.phase === "reading" || p.phase === "writing";
  const statusText = resolveStatusText(copied, fb.submitted, p.phase, p.durationText, p.labels);

  return (
    <footer data-slot="ans-footer" className={ANS_CLS.footerWrap}>
      <div className={ANS_CLS.footerBar}>
        {isStreaming ? (
          <StopStreamButton label={p.labels.stop} onStop={p.onStop} />
        ) : (
          <FooterActionButtons
            copied={copied}
            feedback={fb.rating}
            labels={p.labels}
            onCopy={handleCopy}
            onRegenerate={p.onRegenerate}
            onThumbUp={fb.onThumbUp}
            onThumbDown={fb.onThumbDown}
          />
        )}
        <output data-slot="ans-status" aria-live="polite" className={ANS_CLS.statusOutput}>
          {isStreaming ? "" : statusText}
        </output>
      </div>
      {!isStreaming ? (
        <FeedbackReasonDrawer
          open={fb.drawerOpen}
          reasons={p.feedbackReasons}
          reducedMotion={p.reducedMotion}
          promptLabel={p.labels.feedbackPrompt}
          onSelectReason={fb.onSelectReason}
        />
      ) : null}
    </footer>
  );
}
