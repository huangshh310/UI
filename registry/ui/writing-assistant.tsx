// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { ArrowUp, Mic, Plus, Square } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useId,
  useMemo,
  useState,
} from "react";

export const waRoot = "group/wa mx-auto w-full max-w-[23.75rem] font-sans text-card-foreground";

export const waFrame = [
  "relative overflow-hidden rounded-2xl bg-card ring-1 ring-border/80 shadow-[var(--ui-shadow-sm)]",
  "group-data-[surface=classic]/wa:rounded-[22px] group-data-[surface=classic]/wa:bg-muted/60 group-data-[surface=classic]/wa:p-2",
].join(" ");

export const waInner = [
  "relative flex min-h-[21.5rem] flex-col overflow-hidden",
  "group-data-[surface=classic]/wa:rounded-2xl group-data-[surface=classic]/wa:bg-card group-data-[surface=classic]/wa:ring-1 group-data-[surface=classic]/wa:ring-border/80",
].join(" ");

export const waChip = [
  "m-0 cursor-pointer appearance-none rounded-lg border-0 bg-card/95 px-2.5 py-1.5 font-sans text-xs font-medium text-card-foreground",
  "ring-1 ring-border/75 shadow-2xs transition-colors hover:bg-muted/80",
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  "group-data-[surface=classic]/wa:rounded-full",
].join(" ");
export type WritingAssistantSurface = "clean" | "classic";

export type WritingAssistantRole = "user" | "assistant";

export interface WritingAssistantMessage {
  id: string;
  role: WritingAssistantRole;
  text: string;
}

export interface WritingAssistantData {
  /** 对话消息列表 */
  messages: readonly WritingAssistantMessage[];
  /** 无消息时展示的快捷建议指令 */
  suggestions?: readonly string[];
}

export interface WritingAssistantLabels extends DataStateLabels {
  name: string;
  greeting: string;
  placeholder: string;
  inputAria: string;
  send: string;
  reset: string;
  startDictate: string;
  stopDictate: string;
  writing: string;
}

export interface WritingAssistantBaseProps
  extends Omit<ComponentProps<"article">, "children" | "title">, DataStatusProps {
  name?: ReactNode;
  tagline?: ReactNode;
  greeting?: ReactNode;
  placeholder?: string;
  /** 是否正在生成回复 */
  writing?: boolean;
  /** 受控的输入框草稿 */
  value?: string;
  /** 非受控的初始输入框草稿 */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** 受控的语音听写状态 */
  dictating?: boolean;
  /** 非受控的初始语音听写状态 */
  defaultDictating?: boolean;
  /** 提供时渲染语音听写切换按钮 */
  onDictatingChange?: (dictating: boolean) => void;
  /** 提供时允许提交消息或点击建议芯片 */
  onSend?: (message: string) => void;
  /** 提供且存在消息时在头部渲染新建对话按钮 */
  onReset?: () => void;
  labels?: Partial<WritingAssistantLabels>;
  surface?: WritingAssistantSurface;
}

export type WritingAssistantProps<TSource = WritingAssistantData> = WritingAssistantBaseProps &
  DataSourceProps<WritingAssistantData, TSource>;
function AmbientGlow({ calm }: { calm: boolean }) {
  const reduced = Boolean(useReducedMotion());
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-500",
        calm ? "opacity-20" : "opacity-100",
      )}
    >
      <motion.div
        animate={reduced ? undefined : { x: [0, 12, -6, 0], y: [0, -8, 6, 0] }}
        transition={
          reduced ? { duration: 0 } : { duration: 10, repeat: Infinity, ease: "easeInOut" }
        }
        className="absolute -right-8 -bottom-10 h-48 w-48 rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, color-mix(in oklab, var(--ui-commit-release) 36%, transparent) 0%, color-mix(in oklab, var(--ui-context-file) 22%, transparent) 55%, transparent 75%)",
        }}
      />
      <motion.div
        animate={reduced ? undefined : { x: [0, -10, 8, 0], y: [0, 6, -8, 0] }}
        transition={
          reduced ? { duration: 0 } : { duration: 12, repeat: Infinity, ease: "easeInOut" }
        }
        className="absolute -bottom-12 left-6 h-40 w-44 rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, color-mix(in oklab, var(--ui-trail) 26%, transparent) 0%, transparent 72%)",
        }}
      />
    </div>
  );
}

function SparkleGradientMark() {
  const gid = useId().replaceAll(":", "");
  return (
    <svg aria-hidden="true" width={15} height={15} viewBox="0 0 16 16" className="shrink-0">
      <defs>
        <linearGradient id={gid} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--ui-commit-release)" />
          <stop offset="52%" stopColor="var(--ui-context-file)" />
          <stop offset="100%" stopColor="var(--ui-trail-strong)" />
        </linearGradient>
      </defs>
      <path d="M8 1.5L9.7 6.3L14.5 8L9.7 9.7L8 14.5L6.3 9.7L1.5 8L6.3 6.3Z" fill={`url(#${gid})`} />
    </svg>
  );
}

function AssistantHeader({
  titleId,
  name,
  tagline,
  resetLabel,
  showReset,
  onReset,
}: {
  titleId: string;
  name: ReactNode;
  tagline?: ReactNode;
  resetLabel: string;
  showReset: boolean;
  onReset?: () => void;
}) {
  return (
    <div
      data-slot="writing-assistant-header"
      className="relative z-[1] flex items-center justify-between gap-2 border-b border-border/55 px-4 py-3"
    >
      <div className="min-w-0">
        <p
          id={titleId}
          className="m-0 flex items-center gap-1.5 text-xs font-semibold text-card-foreground"
        >
          <SparkleGradientMark />
          <span>{name}</span>
        </p>
        {tagline && <p className="m-0 text-[11px] text-muted-foreground">{tagline}</p>}
      </div>
      {showReset && onReset && (
        <button
          type="button"
          aria-label={resetLabel}
          onClick={onReset}
          className="m-0 inline-flex h-6 w-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-muted text-card-foreground hover:bg-muted/80 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
        >
          <Plus size={13} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
export const DEFAULT_WRITING_ASSISTANT_LABELS: WritingAssistantLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  name: "写作助手",
  greeting: "今天想写点什么？",
  placeholder: "输入任何写作需求…",
  inputAria: "输入写作指令",
  send: "发送消息",
  reset: "新建对话",
  startDictate: "语音听写",
  stopDictate: "停止听写",
  writing: "正在撰写…",
};
const ICON_BTN_CLS =
  "m-0 inline-flex h-7 w-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 group-data-[surface=classic]/wa:rounded-full";

function ChatTimeline({
  messages,
  writing,
  writingLabel,
}: {
  messages: readonly WritingAssistantMessage[];
  writing: boolean;
  writingLabel: string;
}) {
  const reduced = Boolean(useReducedMotion());
  return (
    <div
      data-slot="writing-assistant-timeline"
      aria-live="polite"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 对话记录区支持键盘滚动浏览长回复
      tabIndex={0}
      className="relative z-[1] flex flex-1 flex-col gap-2.5 overflow-y-auto px-4 py-3 text-xs leading-5 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      {messages.map((msg) => (
        <motion.div
          key={msg.id}
          initial={reduced ? false : { opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduced ? { duration: 0 } : { duration: 0.22 }}
          className={cn("flex", msg.role === "user" ? "justify-end" : "justify-start")}
        >
          <p
            className={cn(
              "m-0 max-w-[85%] rounded-2xl px-3 py-2 whitespace-pre-wrap",
              msg.role === "user"
                ? "rounded-br-md bg-muted text-card-foreground"
                : "bg-transparent px-0 text-card-foreground",
            )}
          >
            {msg.text}
          </p>
        </motion.div>
      ))}
      {writing && (
        <motion.p
          animate={reduced ? undefined : { opacity: [0.45, 1, 0.45] }}
          transition={reduced ? { duration: 0 } : { duration: 1.2, repeat: Infinity }}
          className="m-0 text-xs text-muted-foreground"
        >
          {writingLabel}
        </motion.p>
      )}
    </div>
  );
}

interface ComposerBarProps {
  value: string;
  placeholder: string;
  dictating: boolean;
  disabled: boolean;
  labels: Pick<WritingAssistantLabels, "inputAria" | "send" | "startDictate" | "stopDictate">;
  onChange: (v: string) => void;
  onSend?: () => void;
  onToggleDictate?: () => void;
}

function DictationMeter() {
  const reduced = Boolean(useReducedMotion());
  return (
    <span aria-hidden="true" className="inline-flex items-center gap-[2px] px-1">
      {[0, 1, 2].map((idx) => (
        <motion.span
          key={idx}
          animate={reduced ? { height: 8 } : { height: [5, 13, 5] }}
          transition={
            reduced ? { duration: 0 } : { duration: 0.75, repeat: Infinity, delay: idx * 0.14 }
          }
          className="w-[2px] rounded-full bg-trail-strong"
        />
      ))}
    </span>
  );
}

function DictateButton({
  dictating,
  disabled,
  labels,
  onToggle,
}: {
  dictating: boolean;
  disabled: boolean;
  labels: Pick<WritingAssistantLabels, "startDictate" | "stopDictate">;
  onToggle: () => void;
}) {
  return (
    <>
      {dictating ? <DictationMeter /> : null}
      <button
        type="button"
        disabled={disabled}
        aria-label={dictating ? labels.stopDictate : labels.startDictate}
        aria-pressed={dictating}
        onClick={onToggle}
        className={cn(
          ICON_BTN_CLS,
          "transition-colors",
          dictating
            ? "bg-trail-strong text-white"
            : "bg-transparent text-muted-foreground hover:bg-muted/70 hover:text-card-foreground",
        )}
      >
        {dictating ? <Square size={10} aria-hidden="true" /> : <Mic size={14} aria-hidden="true" />}
      </button>
    </>
  );
}

function ComposerActions({
  dictating,
  canSend,
  disabled,
  labels,
  onSend,
  onToggleDictate,
}: {
  dictating: boolean;
  canSend: boolean;
  disabled: boolean;
  labels: Pick<WritingAssistantLabels, "send" | "startDictate" | "stopDictate">;
  onSend?: () => void;
  onToggleDictate?: () => void;
}) {
  return (
    <div className="flex items-center gap-1">
      {onToggleDictate && (
        <DictateButton
          dictating={dictating}
          disabled={disabled}
          labels={labels}
          onToggle={onToggleDictate}
        />
      )}
      {onSend && canSend && (
        <button
          type="button"
          disabled={disabled}
          aria-label={labels.send}
          onClick={onSend}
          className={cn(
            ICON_BTN_CLS,
            "bg-foreground text-background transition-opacity hover:opacity-90",
          )}
        >
          <ArrowUp size={13} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function ComposerBar({
  value,
  placeholder,
  dictating,
  disabled,
  labels,
  onChange,
  onSend,
  onToggleDictate,
}: ComposerBarProps) {
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && onSend && !disabled) {
      e.preventDefault();
      onSend();
    }
  };
  return (
    <div
      data-slot="writing-assistant-composer"
      className="relative z-[1] flex items-end gap-1.5 bg-transparent px-3.5 py-2.5 group-data-[surface=classic]/wa:m-2 group-data-[surface=classic]/wa:rounded-full group-data-[surface=classic]/wa:bg-card/90 group-data-[surface=classic]/wa:py-1.5 group-data-[surface=classic]/wa:ring-1 group-data-[surface=classic]/wa:ring-border"
    >
      <textarea
        rows={1}
        disabled={disabled}
        aria-label={labels.inputAria}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        className="max-h-20 min-h-6 flex-1 resize-none border-0 bg-transparent px-0.5 py-0.5 font-sans text-xs leading-5 text-card-foreground placeholder:text-muted-foreground focus:outline-none disabled:opacity-50"
      />
      <ComposerActions
        canSend={value.trim().length > 0}
        dictating={dictating}
        disabled={disabled}
        labels={labels}
        onSend={onSend}
        onToggleDictate={onToggleDictate}
      />
    </div>
  );
}

function EmptySuggestions({
  greeting,
  suggestions,
  onPick,
}: {
  greeting: ReactNode;
  suggestions: readonly string[];
  onPick?: (text: string) => void;
}) {
  return (
    <div
      data-slot="writing-assistant-suggestions"
      className="relative z-[1] flex flex-1 flex-col justify-end gap-3 px-4 pt-12 pb-3"
    >
      <p className="m-0 text-[14px] font-semibold tracking-tight text-card-foreground">
        {greeting}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {suggestions.map((sg) =>
          onPick ? (
            <button key={sg} type="button" onClick={() => onPick(sg)} className={waChip}>
              {sg}
            </button>
          ) : (
            <span key={sg} className={cn(waChip, "cursor-default")}>
              {sg}
            </span>
          ),
        )}
      </div>
    </div>
  );
}
function stripWritingProps<TSource>(raw: WritingAssistantProps<TSource>) {
  const {
    data: _d,
    adapter: _ad,
    status: _st,
    error: _er,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    name: _n,
    tagline: _tg,
    greeting: _g,
    placeholder: _p,
    writing: _w,
    value: _v,
    defaultValue: _dv,
    onValueChange: _ov,
    dictating: _dt,
    defaultDictating: _ddt,
    onDictatingChange: _odt,
    onSend: _os,
    onReset: _ors,
    labels: _lb,
    surface: _sf,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function useComposerControls(raw: WritingAssistantBaseProps) {
  const [innerValue, setInnerValue] = useState(raw.defaultValue ?? "");
  const [innerDictating, setInnerDictating] = useState(raw.defaultDictating ?? false);
  const value = raw.value !== undefined ? raw.value : innerValue;
  const dictating = raw.dictating !== undefined ? raw.dictating : innerDictating;

  const setValue = (next: string) => {
    if (raw.value === undefined) setInnerValue(next);
    raw.onValueChange?.(next);
  };

  const setDictating = (next: boolean) => {
    if (raw.dictating === undefined) setInnerDictating(next);
    raw.onDictatingChange?.(next);
  };

  const toggleDictate = raw.onDictatingChange ? () => setDictating(!dictating) : undefined;
  const submit = raw.onSend
    ? (text: string) => {
        const clean = text.trim();
        if (!clean || raw.writing) return;
        if (dictating && raw.onDictatingChange) setDictating(false);
        setValue("");
        raw.onSend?.(clean);
      }
    : undefined;

  return { value, setValue, dictating, toggleDictate, submit };
}

function isAssistantDataEmpty(data: WritingAssistantData | undefined): boolean {
  if (!data) return true;
  return data.messages.length === 0 && (data.suggestions?.length ?? 0) === 0;
}

function AssistantBody({
  raw,
  data,
  status,
  labels,
  onPickSuggestion,
}: {
  raw: WritingAssistantBaseProps;
  data: WritingAssistantData | undefined;
  status: DataStatus;
  labels: WritingAssistantLabels;
  onPickSuggestion?: (text: string) => void;
}) {
  const messages = data?.messages ?? [];
  const suggestions = data?.suggestions ?? [];
  return (
    <div data-slot="writing-assistant-body" className="relative z-[1] flex flex-1 flex-col">
      <DataState
        status={status}
        error={raw.error}
        onRetry={raw.onRetry}
        loadingState={raw.loadingState}
        emptyState={raw.emptyState}
        errorState={raw.errorState}
        labels={labels}
        skeletonRows={3}
        className="flex-1"
      >
        {messages.length > 0 ? (
          <ChatTimeline
            messages={messages}
            writing={Boolean(raw.writing)}
            writingLabel={labels.writing}
          />
        ) : (
          <EmptySuggestions
            greeting={raw.greeting ?? labels.greeting}
            suggestions={suggestions}
            onPick={onPickSuggestion}
          />
        )}
      </DataState>
    </div>
  );
}

function AssistantShell({
  raw,
  data,
  status,
  labels,
  titleId,
}: {
  raw: WritingAssistantBaseProps;
  data: WritingAssistantData | undefined;
  status: DataStatus;
  labels: WritingAssistantLabels;
  titleId: string;
}) {
  const controls = useComposerControls(raw);
  const hasEntries = status === "success" && (data?.messages.length ?? 0) > 0;
  const sendDraft = controls.submit ? () => controls.submit?.(controls.value) : undefined;

  return (
    <div className={waFrame}>
      <div className={waInner}>
        <AmbientGlow calm={hasEntries} />
        <AssistantHeader
          titleId={titleId}
          name={raw.name ?? labels.name}
          tagline={raw.tagline}
          resetLabel={labels.reset}
          showReset={hasEntries}
          onReset={raw.onReset}
        />
        <AssistantBody
          data={data}
          labels={labels}
          onPickSuggestion={controls.submit}
          raw={raw}
          status={status}
        />
        <ComposerBar
          dictating={controls.dictating}
          disabled={status === "loading" || Boolean(raw.writing)}
          labels={labels}
          onChange={controls.setValue}
          onSend={sendDraft}
          onToggleDictate={controls.toggleDictate}
          placeholder={raw.placeholder ?? labels.placeholder}
          value={controls.value}
        />
      </div>
    </div>
  );
}

export function WritingAssistant<TSource = WritingAssistantData>(
  raw: WritingAssistantProps<TSource>,
) {
  const data = useAdaptedData(raw);
  const status = resolveDataStatus(raw.status, isAssistantDataEmpty(data));
  const labels = useMemo(
    () => ({ ...DEFAULT_WRITING_ASSISTANT_LABELS, ...raw.labels }),
    [raw.labels],
  );
  const titleId = useId();

  return (
    <article
      {...stripWritingProps(raw)}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="writing-assistant"
      data-surface={raw.surface ?? "clean"}
      data-status={status}
      className={cn(waRoot, raw.className)}
    >
      <AssistantShell data={data} labels={labels} raw={raw} status={status} titleId={titleId} />
    </article>
  );
}
