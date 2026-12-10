"use client";

/**
 * 示例：MessageStreamingText 真实打字机——模拟分段到达的流式文本，
 * 前缀续写不打断节奏，完成后浮现操作行；prefers-reduced-motion 直接全量。
 */
import {
  Message,
  MessageAction,
  MessageActions,
  MessageContent,
  MessageReceipt,
  MessageStreamingText,
} from "@matt-ui/ui";
import { Copy, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";

const FULL_TEXT =
  "灰度方案三步走：第一步选一个中等流量仓库先行切换分片库存桶，保留旧表双写一天用于回滚；第二步观察 48 小时，重点盯行锁等待时长和库存查询 P95，阈值突破就自动暂停放量；第三步确认无回归后按仓库流量升序逐批切换，每批间隔至少两小时，全部切完后旧表转只读归档。";

const FEED_CHUNK = 24;
const FEED_MS = 320;

/** 模拟服务端分段推送：每隔一段时间向已到达文本追加一段，卸载时清理 */
const useStreamFeed = () => {
  const [arrived, setArrived] = useState("");
  useEffect(() => {
    let cursor = 0;
    const timer = setInterval(() => {
      cursor = Math.min(cursor + FEED_CHUNK, FULL_TEXT.length);
      setArrived(FULL_TEXT.slice(0, cursor));
      if (cursor >= FULL_TEXT.length) clearInterval(timer);
    }, FEED_MS);
    return () => clearInterval(timer);
  }, []);
  return arrived;
};

/** 单条流式回复：key 重挂载即完整重置，无需手工状态复位 */
const StreamingReply = ({ onReplay }: { onReplay: () => void }) => {
  const arrived = useStreamFeed();
  const [completed, setCompleted] = useState(false);
  return (
    <Message
      from="assistant"
      author="Matt AI"
      model="Matt Pro 4"
      status={completed ? "ready" : "streaming"}
    >
      <MessageContent>
        <MessageStreamingText text={arrived} onComplete={() => setCompleted(true)} />
      </MessageContent>
      {completed && (
        <MessageActions>
          <MessageAction label="复制回复" copyText={FULL_TEXT}>
            <Copy aria-hidden="true" className="size-3.5" />
          </MessageAction>
          <MessageAction label="重新生成" onClick={onReplay}>
            <RotateCcw aria-hidden="true" className="size-3.5" />
          </MessageAction>
        </MessageActions>
      )}
    </Message>
  );
};

export default function MessageStreamingTypewriterDemo() {
  const [replayKey, setReplayKey] = useState(0);
  return (
    <div className="flex flex-col gap-6 px-2 py-4">
      <Message from="user">
        <MessageContent>库存分片的灰度方案出了吗？给我一版可以直接评审的。</MessageContent>
        <MessageReceipt status="read" time="16:40" />
      </Message>
      <StreamingReply key={replayKey} onReplay={() => setReplayKey((prev) => prev + 1)} />
    </div>
  );
}
