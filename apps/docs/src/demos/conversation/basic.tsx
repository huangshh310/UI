"use client";

/**
 * 示例：Conversation 实时流式对话画布、贴底自动跟随、上滚未读回底胶囊与内嵌追问输入栏。
 */
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
  Message,
  MessageContent,
} from "@matt-ui/ui";
import { ArrowUp, Play, Square } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type FormEvent,
  type SetStateAction,
} from "react";

interface DemoTurn {
  id: string;
  role: "user" | "assistant";
  text: string;
  streaming?: boolean;
}

const INTRO_TURNS: DemoTurn[] = [
  { id: "t1", role: "user", text: "想在家冲一杯风味干净的浅烘耶加雪菲，手冲参数怎么定？" },
  {
    id: "t2",
    role: "assistant",
    text: "建议粉水比 1:15（15g 粉配 225ml 水），水温控制在 91°C。先注水 30ml 闷蒸 30 秒，再分两段中心慢注，总萃取时长约 2 分 10 秒。",
  },
  { id: "t3", role: "user", text: "如果喝起来尾段偏涩，通常先调哪一个变量？" },
  {
    id: "t4",
    role: "assistant",
    text: "优先把研磨度调粗 1–2 格，其次把水温降到 89°C。尾段发涩多半来自细粉过萃或末段水位下降过慢，第二段注水高度保持在粉层上方 3cm 会更顺滑。",
  },
];

const FOLLOWUP_TIP =
  "顺便补一个小技巧：冲煮完成后轻晃分享壶 3 秒让上下层浓度融合，温度微降到 60°C 左右时，柑橘与白花香气的层次会更立体。";

const QUICK_PROMPTS = ["冰手冲比例怎么调？", "换法兰绒滤布呢？", "水质 TDS 建议多少？"];

const REPLY_MAP: Record<string, string> = {
  "冰手冲比例怎么调？":
    "冰手冲推荐日式急冷法：15g 粉、下壶先放 90g 冰块，热水用 135ml（92°C）分三段慢注。热萃部分浓度更高，融冰后香气清亮且甜感集中。",
  "换法兰绒滤布呢？":
    "法兰绒流速慢、油脂保留多，建议研磨度再调粗半格，水温降到 88°C，总萃取控制在 2 分 30 秒以内，口感会像奶油一样圆润。",
  "水质 TDS 建议多少？":
    "浅烘花果调最适合 TDS 60–90ppm 的软水。矿物质过高会压住柑橘酸质，用过滤水或低钠矿泉水就能明显提升干净度。",
};

const resolveReply = (prompt: string) =>
  REPLY_MAP[prompt] ??
  `关于「${prompt}」，建议每次只微调一个变量（研磨度、水温或注水节奏），并记录总萃取时长，通常调整 2 次就能锁定最顺口的风味甜区。`;

const useStreamRunner = (setTurns: Dispatch<SetStateAction<DemoTurn[]>>) => {
  const [streaming, setStreaming] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    setStreaming(false);
    setTurns((prev) => prev.map((t) => (t.streaming ? { ...t, streaming: false } : t)));
  }, [setTurns]);

  const start = useCallback(
    (targetId: string, fullText: string) => {
      stop();
      setStreaming(true);
      let cursor = 0;
      timerRef.current = setInterval(() => {
        cursor = Math.min(fullText.length, cursor + 3);
        const done = cursor >= fullText.length;
        setTurns((prev) =>
          prev.map((t) =>
            t.id === targetId ? { ...t, text: fullText.slice(0, cursor), streaming: !done } : t,
          ),
        );
        if (done) stop();
      }, 28);
    },
    [setTurns, stop],
  );

  return { streaming, start, stop };
};

const useAutoIntroStream = (
  setTurns: Dispatch<SetStateAction<DemoTurn[]>>,
  start: (targetId: string, fullText: string) => void,
  stop: () => void,
) => {
  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return stop;

    const delay = setTimeout(() => {
      setTurns((prev) =>
        prev.some((t) => t.id === "t5")
          ? prev
          : [...prev, { id: "t5", role: "assistant", text: "", streaming: true }],
      );
      start("t5", FOLLOWUP_TIP);
    }, 520);
    return () => {
      clearTimeout(delay);
      stop();
    };
  }, [setTurns, start, stop]);
};

const useStreamingConversation = () => {
  const [turns, setTurns] = useState<DemoTurn[]>(INTRO_TURNS);
  const [atBottom, setAtBottom] = useState(true);
  const [unread, setUnread] = useState(0);
  const atBottomRef = useRef(true);
  const scriptIdxRef = useRef(0);
  const { streaming, start, stop } = useStreamRunner(setTurns);

  useAutoIntroStream(setTurns, start, stop);

  const sendMessage = useCallback(
    (raw: string) => {
      const prompt = raw.trim();
      if (!prompt) return;
      const replyId = `a-${Date.now()}`;
      setTurns((prev) => [
        ...prev,
        { id: `u-${Date.now()}`, role: "user", text: prompt },
        { id: replyId, role: "assistant", text: "", streaming: true },
      ]);
      if (!atBottomRef.current) setUnread((c) => c + 1);
      start(replyId, resolveReply(prompt));
    },
    [start],
  );

  const playNextRound = useCallback(() => {
    const prompt = QUICK_PROMPTS[scriptIdxRef.current % QUICK_PROMPTS.length]!;
    scriptIdxRef.current += 1;
    sendMessage(prompt);
  }, [sendMessage]);

  const handleAtBottomChange = useCallback((next: boolean) => {
    atBottomRef.current = next;
    setAtBottom(next);
    if (next) setUnread(0);
  }, []);

  return {
    turns,
    streaming,
    atBottom,
    unread,
    sendMessage,
    playNextRound,
    stopStream: stop,
    handleAtBottomChange,
  };
};

const formatStatusLabel = (streaming: boolean, atBottom: boolean, unread: number) =>
  streaming
    ? "流式输出中"
    : atBottom
      ? "贴底跟随中"
      : unread > 0
        ? `已暂停 · 未读 ${unread}`
        : "已暂停跟随";

const DemoHeader = ({
  streaming,
  statusText,
  onToggleDemo,
}: {
  streaming: boolean;
  statusText: string;
  onToggleDemo: () => void;
}) => (
  <div className="flex items-center justify-between gap-2">
    <div className="flex min-w-0 items-center gap-2.5">
      <span
        aria-hidden="true"
        className={`size-2 shrink-0 rounded-full ${
          streaming ? "animate-pulse bg-primary motion-reduce:animate-none" : "bg-primary/80"
        }`}
      />
      <span className="truncate font-sans text-[13px] font-semibold tracking-tight text-foreground">
        手冲咖啡顾问
      </span>
      <span className="hidden shrink-0 rounded-full bg-muted/80 px-2 py-0.5 font-mono text-[10.5px] text-muted-foreground sm:inline-flex dark:bg-white/[0.06]">
        {statusText}
      </span>
    </div>
    <button
      type="button"
      onClick={onToggleDemo}
      className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-solid border-border bg-secondary/75 px-3 font-sans text-[11.5px] font-medium whitespace-nowrap text-foreground transition-colors hover:bg-accent/70 outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring dark:border-white/10 dark:bg-white/[0.07] dark:hover:bg-white/[0.12]"
    >
      {streaming ? (
        <Square aria-hidden="true" className="size-2.5 fill-current" />
      ) : (
        <Play aria-hidden="true" className="size-2.5 fill-current" />
      )}
      <span>{streaming ? "停止" : "演示对话"}</span>
    </button>
  </div>
);

const QuickPromptRow = ({ onPick }: { onPick: (prompt: string) => void }) => (
  <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto sm:flex-wrap">
    {QUICK_PROMPTS.map((item) => (
      <button
        key={item}
        type="button"
        onClick={() => onPick(item)}
        className="shrink-0 cursor-pointer rounded-full border border-solid border-border/80 bg-secondary/55 px-2.5 py-1 font-sans text-[11px] whitespace-nowrap text-muted-foreground transition-colors hover:border-foreground/20 hover:bg-secondary hover:text-foreground outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.09]"
      >
        {item}
      </button>
    ))}
  </div>
);

const ComposerSubmitBtn = ({ streaming, disabled }: { streaming: boolean; disabled: boolean }) => (
  <button
    type="submit"
    disabled={disabled}
    aria-label={streaming ? "停止生成" : "发送消息"}
    className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-xl border-0 bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground outline-none focus-visible:ring-1 focus-visible:ring-ring"
  >
    {streaming ? (
      <Square aria-hidden="true" className="size-3 fill-current" />
    ) : (
      <ArrowUp aria-hidden="true" className="size-4" />
    )}
  </button>
);

const DemoComposer = ({
  streaming,
  onSend,
  onStop,
}: {
  streaming: boolean;
  onSend: (text: string) => void;
  onStop: () => void;
}) => {
  const [draft, setDraft] = useState("");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (streaming) return onStop();
    if (!draft.trim()) return;
    onSend(draft);
    setDraft("");
  };

  return (
    <div className="flex flex-col gap-2">
      <QuickPromptRow onPick={onSend} />
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 rounded-2xl border border-solid border-border bg-background/80 py-1 pr-1 pl-3.5 transition-colors focus-within:border-primary/45 dark:border-white/10 dark:bg-white/[0.03]"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="继续提问，体验实时流式对话与贴底跟随…"
          aria-label="发送对话消息"
          className="h-8 min-w-0 flex-1 border-0 bg-transparent font-sans text-[13px] text-foreground placeholder:text-muted-foreground/75 outline-none"
        />
        <ComposerSubmitBtn streaming={streaming} disabled={!streaming && !draft.trim()} />
      </form>
    </div>
  );
};

export default function ConversationBasicDemo() {
  const chat = useStreamingConversation();
  const statusText = formatStatusLabel(chat.streaming, chat.atBottom, chat.unread);

  return (
    <Conversation
      variant="surface"
      fadeEdges
      unreadCount={chat.unread}
      onAtBottomChange={chat.handleAtBottomChange}
      header={
        <DemoHeader
          streaming={chat.streaming}
          statusText={statusText}
          onToggleDemo={chat.streaming ? chat.stopStream : chat.playNextRound}
        />
      }
      footer={
        <DemoComposer
          streaming={chat.streaming}
          onSend={chat.sendMessage}
          onStop={chat.stopStream}
        />
      }
      className="h-[440px] w-full max-w-2xl"
    >
      <ConversationContent size="sm" className="pb-6">
        {chat.turns.map((turn) => (
          <Message key={turn.id} from={turn.role} status={turn.streaming ? "streaming" : "ready"}>
            <MessageContent>{turn.text || "思考中…"}</MessageContent>
          </Message>
        ))}
      </ConversationContent>
      <ConversationScrollButton />
    </Conversation>
  );
}
