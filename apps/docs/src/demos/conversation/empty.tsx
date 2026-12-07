"use client";

/**
 * 示例：主流 Agent 居中欢迎态（极简问候 + 居中悬浮输入器 + 能力开关 + 意图胶囊），
 * 发送或点击意图胶囊后无缝过渡为带底部停靠输入栏的实时流式对话。
 */
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
  Message,
  MessageContent,
} from "@matt-ui/ui";
import {
  ArrowUp,
  AtSign,
  Code2,
  Cpu,
  FileText,
  GitBranch,
  Globe,
  RotateCcw,
  Square,
  Terminal,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";

interface AgentTurn {
  id: string;
  role: "user" | "assistant";
  text: string;
  streaming?: boolean;
}
type ModeKey = "thinking" | "webSearch" | "attached";
type AgentModes = Record<ModeKey, boolean>;

const STARTERS = [
  ["审查组件代码", "帮我审查 conversation.tsx 的滚动状态机", Code2],
  ["拆解重构计划", "把流式对话容器拆成原语与组合两层", GitBranch],
  ["排查构建报错", "flex-col 里设 h-72 为什么不滚动？", Terminal],
  ["生成单测规约", "为贴底追踪与未读计数列 3 条断言", FileText],
] as const;

const REPLIES: Record<string, string> = {
  "帮我审查 conversation.tsx 的滚动状态机":
    '已完成审查：MutationObserver 与 ResizeObserver 已覆盖流式撑高与缩放，ConversationContent 声明 role="log" 并同步播报未读数。',
  把流式对话容器拆成原语与组合两层:
    "建议分三步：原语层专注滚动锚定与头尾插槽，组合层按需拼装 Message 与输入器，最后补齐双主题对比度与键盘回归用例。",
  "flex-col 里设 h-72 为什么不滚动？":
    "常见根因：子容器自带 flex-1 覆盖显式 height，或缺少 min-h-0 被内容撑开。移除默认 flex-1 并保留 min-h-0 overflow-y-auto 即可。",
  "为贴底追踪与未读计数列 3 条断言":
    "建议覆盖：初始贴底隐藏回底按钮与底边遮罩；上滚后触发 onAtBottomChange(false) 并浮现未读计数；点击按钮平滑归位并清零。",
};

const MODES = [
  ["thinking", "深度思考", Cpu],
  ["webSearch", "联网检索", Globe],
  ["attached", "conversation.tsx", AtSign],
] as const;

const resolveReply = (prompt: string, modes: AgentModes) => {
  if (REPLIES[prompt]) return REPLIES[prompt];
  const tags = [modes.thinking && "深度思考", modes.webSearch && "联网检索"]
    .filter(Boolean)
    .join(" · ");
  return `${tags ? `已启用 ${tags}。\n\n` : ""}关于「${prompt}」，已结合工作区上下文整理最小改动路径：先锁定接口与边界状态，再补充可复现验证用例。`;
};

const useAgentChat = () => {
  const [turns, setTurns] = useState<AgentTurn[]>([]);
  const [streaming, setStreaming] = useState(false);
  const [modes, setModes] = useState<AgentModes>({
    thinking: true,
    webSearch: false,
    attached: true,
  });
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    setStreaming(false);
    setTurns((prev) => prev.map((t) => (t.streaming ? { ...t, streaming: false } : t)));
  }, []);

  useEffect(() => stop, [stop]);

  const send = useCallback(
    (raw: string) => {
      const prompt = raw.trim();
      if (!prompt) return;
      stop();
      const id = `agent-a-${Date.now()}`;
      const fullText = resolveReply(prompt, modes);
      setTurns((prev) => [
        ...prev,
        { id: `agent-u-${Date.now()}`, role: "user", text: prompt },
        { id, role: "assistant", text: "", streaming: true },
      ]);
      setStreaming(true);
      let cursor = 0;
      timerRef.current = setInterval(() => {
        cursor = Math.min(fullText.length, cursor + 4);
        const done = cursor >= fullText.length;
        setTurns((prev) =>
          prev.map((t) =>
            t.id === id ? { ...t, text: fullText.slice(0, cursor), streaming: !done } : t,
          ),
        );
        if (done) stop();
      }, 24);
    },
    [modes, stop],
  );

  const toggle = (key: ModeKey) => setModes((m) => ({ ...m, [key]: !m[key] }));
  const reset = () => (stop(), setTurns([]));
  return { turns, streaming, modes, toggle, send, stop, reset };
};

const SubmitBtn = ({ streaming, disabled }: { streaming: boolean; disabled: boolean }) => (
  <button
    type="submit"
    disabled={disabled}
    aria-label={streaming ? "停止生成" : "发送指令"}
    className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-xl border-0 bg-foreground text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground outline-none focus-visible:ring-1 focus-visible:ring-ring"
  >
    {streaming ? (
      <Square aria-hidden="true" className="size-3 fill-current" />
    ) : (
      <ArrowUp aria-hidden="true" className="size-4" />
    )}
  </button>
);

interface ComposerProps {
  modes: AgentModes;
  onToggle: (key: ModeKey) => void;
  onSend: (text: string) => void;
}

const HeroToolbar = ({
  modes,
  canSend,
  onToggle,
}: Omit<ComposerProps, "onSend"> & { canSend: boolean }) => (
  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
    <div className="flex flex-wrap items-center gap-1.5">
      {MODES.map(([key, label, Icon]) => (
        <button
          key={key}
          type="button"
          aria-pressed={modes[key]}
          onClick={() => onToggle(key)}
          className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-solid px-2.5 font-sans text-[11.5px] font-medium transition-colors outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring ${
            modes[key]
              ? "border-primary/35 bg-primary/10 text-foreground dark:border-primary/45 dark:bg-primary/18"
              : "border-transparent bg-secondary/75 text-muted-foreground hover:bg-secondary hover:text-foreground dark:bg-white/[0.06] dark:hover:bg-white/[0.1]"
          }`}
        >
          <Icon
            aria-hidden="true"
            className={`size-3.5 ${modes[key] ? "text-primary dark:text-info" : ""}`}
          />
          {label}
        </button>
      ))}
    </div>
    <div className="flex items-center gap-2">
      <span className="hidden font-mono text-[11px] text-muted-foreground sm:inline">
        Matt Pro 4
      </span>
      <SubmitBtn streaming={false} disabled={!canSend} />
    </div>
  </div>
);

const HeroComposer = ({ modes, onToggle, onSend }: ComposerProps) => {
  const [draft, setDraft] = useState("");
  const submit = () => {
    if (!draft.trim()) return;
    onSend(draft);
    setDraft("");
  };
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  };
  return (
    <form
      onSubmit={(e: FormEvent) => (e.preventDefault(), submit())}
      className="mx-auto flex w-full max-w-xl flex-col gap-3 rounded-[22px] border border-solid border-border bg-card p-3.5 text-left shadow-[0_14px_38px_-18px_rgba(15,23,42,0.16),0_1px_3px_rgba(15,23,42,0.05)] transition-[border-color,box-shadow] duration-(--ui-duration-fast) focus-within:border-primary/40 focus-within:shadow-[0_18px_44px_-18px_rgba(122,94,228,0.22),0_1px_3px_rgba(15,23,42,0.06)] dark:border-white/10 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_22px_50px_-20px_rgba(0,0,0,0.75)]"
    >
      <textarea
        rows={2}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder="描述你想构建的功能、粘贴报错，或点击下方意图直接开始…"
        aria-label="输入 Agent 对话指令"
        className="w-full resize-none border-0 bg-transparent px-1 pt-0.5 font-sans text-[14px] leading-relaxed text-foreground placeholder:text-muted-foreground/75 outline-none"
      />
      <HeroToolbar modes={modes} canSend={Boolean(draft.trim())} onToggle={onToggle} />
    </form>
  );
};

const DockedComposer = ({
  streaming,
  onSend,
  onStop,
}: {
  streaming: boolean;
  onSend: (t: string) => void;
  onStop: () => void;
}) => {
  const [draft, setDraft] = useState("");
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (streaming) return onStop();
    if (!draft.trim()) return;
    onSend(draft);
    setDraft("");
  };
  return (
    <form
      onSubmit={onSubmit}
      className="flex items-center gap-2 rounded-2xl border border-solid border-border bg-background/80 py-1 pr-1 pl-3.5 transition-colors focus-within:border-primary/45 dark:border-white/10 dark:bg-white/[0.03]"
    >
      <input
        type="text"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        placeholder="继续追问，或在顶部点击新对话返回空态…"
        aria-label="继续对话输入"
        className="h-8 min-w-0 flex-1 border-0 bg-transparent font-sans text-[13px] text-foreground placeholder:text-muted-foreground/75 outline-none"
      />
      <SubmitBtn streaming={streaming} disabled={!streaming && !draft.trim()} />
    </form>
  );
};

const ActiveHeader = ({ thinking, onReset }: { thinking: boolean; onReset: () => void }) => (
  <div className="flex items-center justify-between gap-2">
    <div className="flex items-center gap-2">
      <span aria-hidden="true" className="size-2 rounded-full bg-primary" />
      <span className="font-sans text-[13px] font-semibold text-foreground">Matt Pro 4</span>
      {thinking && (
        <span className="rounded-full border border-solid border-primary/30 bg-primary/10 px-2 py-0.5 font-mono text-[10.5px] text-foreground dark:border-primary/40 dark:bg-primary/18">
          深度思考
        </span>
      )}
    </div>
    <button
      type="button"
      onClick={onReset}
      className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-solid border-border bg-secondary/70 px-3 font-sans text-[11.5px] font-medium whitespace-nowrap text-foreground transition-colors hover:bg-accent/70 outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring dark:border-white/10 dark:bg-white/[0.06]"
    >
      <RotateCcw aria-hidden="true" className="size-3" /> 新对话
    </button>
  </div>
);

export default function ConversationEmptyDemo() {
  const chat = useAgentChat();
  const isEmpty = chat.turns.length === 0;
  const header = isEmpty ? undefined : (
    <ActiveHeader thinking={chat.modes.thinking} onReset={chat.reset} />
  );
  const footer = isEmpty ? undefined : (
    <DockedComposer streaming={chat.streaming} onSend={chat.send} onStop={chat.stop} />
  );

  return (
    <Conversation
      variant={isEmpty ? "minimal" : "surface"}
      fadeEdges={!isEmpty}
      header={header}
      footer={footer}
      className={isEmpty ? "min-h-[380px] w-full max-w-2xl" : "h-[420px] w-full max-w-2xl"}
    >
      <ConversationContent size="md">
        {isEmpty ? (
          <ConversationEmptyState badge="matt-ui · main" title="今天想一起构建什么？">
            <HeroComposer modes={chat.modes} onToggle={chat.toggle} onSend={chat.send} />
            <div className="mx-auto mt-3.5 flex w-full max-w-xl flex-wrap items-center justify-center gap-2">
              {STARTERS.map(([label, prompt, Icon]) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => chat.send(prompt)}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-solid border-border/90 bg-card/90 px-3.5 font-sans text-xs font-medium text-foreground/85 shadow-[0_2px_8px_-4px_rgba(15,23,42,0.1)] transition-[transform,border-color,background-color] duration-(--ui-duration-fast) hover:-translate-y-0.5 hover:border-foreground/22 hover:bg-card hover:text-foreground active:translate-y-0 outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring dark:border-white/10 dark:bg-card/85 dark:hover:border-white/22"
                >
                  <Icon aria-hidden="true" className="size-3.5 text-muted-foreground" />
                  {label}
                </button>
              ))}
            </div>
          </ConversationEmptyState>
        ) : (
          chat.turns.map((turn) => (
            <Message key={turn.id} from={turn.role} status={turn.streaming ? "streaming" : "ready"}>
              <MessageContent className="whitespace-pre-line">
                {turn.text || "思考中…"}
              </MessageContent>
            </Message>
          ))
        )}
      </ConversationContent>
      <ConversationScrollButton />
    </Conversation>
  );
}
