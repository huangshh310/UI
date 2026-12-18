"use client";

import {
  Message,
  MessageActions,
  MessageContent,
  MessageVersionText,
  type MessageFeedbackDetail,
  type MessageFeedbackVote,
} from "@matt-ui/ui";
import { RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const RELEASE_VERSIONS = [
  "2.4 版本新增共享工作区、同步耗时减半，并修复了 Windows 下批量导出异常。完整变更说明与升级指引已同步至发行日志。",
  "共享工作区已随 2.4 正式开放。核心同步链路耗时缩短约 50%，Windows 批量导出中断问题一并修复，原有项目配置无需迁移。",
  "本次 2.4 聚焦协作与稳定性：开放团队共享工作区，增量同步耗时压低一半，并解决了 Windows 环境大文件导出失败的问题。",
] as const;

function formatEventText(vote: MessageFeedbackVote, detail?: MessageFeedbackDetail): string {
  const ver = (detail?.version ?? 0) + 1;
  if (detail?.reasonLabel) {
    return detail.customText
      ? `版本 ${ver} 反馈：${detail.reasonLabel}（${detail.customText}）`
      : `版本 ${ver} 反馈：${detail.reasonLabel}`;
  }
  if (vote === "up") return `已赞同版本 ${ver}`;
  if (vote === "down") return `已点踩版本 ${ver}`;
  return `已取消版本 ${ver} 评价`;
}

function useBasicDemoState() {
  const [count, setCount] = useState(1);
  const [version, setVersion] = useState(0);
  const [regenerating, setRegenerating] = useState(false);
  const [lastEvent, setLastEvent] = useState("悬停在回复区域或聚焦按钮以交互");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const visibleVersions = RELEASE_VERSIONS.slice(0, count);
  const currentText = visibleVersions[version] ?? RELEASE_VERSIONS[0];

  const handleRegenerate = () => {
    if (regenerating) return;
    setRegenerating(true);
    timerRef.current = setTimeout(() => {
      setRegenerating(false);
      if (count < RELEASE_VERSIONS.length) {
        const nextCount = count + 1;
        setCount(nextCount);
        setVersion(nextCount - 1);
        setLastEvent(`已生成版本 ${nextCount} / ${nextCount}`);
        return;
      }
      const next = (version + 1) % count;
      setVersion(next);
      setLastEvent(`已切换至版本 ${next + 1} / ${count}`);
    }, 360);
  };

  const handleReset = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setRegenerating(false);
    setCount(1);
    setVersion(0);
    setLastEvent("已重置为初始回复");
  };

  return {
    visibleVersions,
    currentText,
    version,
    setVersion,
    regenerating,
    lastEvent,
    setLastEvent,
    handleRegenerate,
    handleReset,
  };
}

export function MessageActionsBasic() {
  const demo = useBasicDemoState();

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-5 py-2">
      <Message from="user">
        <MessageContent>简短总结一下 2.4 版本的核心更新，控制在一小段内。</MessageContent>
      </Message>

      <div data-ui-message="" className="flex flex-col gap-2">
        <MessageVersionText text={demo.currentText} versionKey={demo.version} />
        <MessageActions
          versions={demo.visibleVersions}
          version={demo.version}
          regenerating={demo.regenerating}
          onVersionChange={(next) => {
            demo.setVersion(next);
            demo.setLastEvent(`正在查看版本 ${next + 1} / ${demo.visibleVersions.length}`);
          }}
          onCopy={() => demo.setLastEvent(`已复制版本 ${demo.version + 1} 内容`)}
          onRegenerate={demo.handleRegenerate}
          onFeedback={(vote, detail) => demo.setLastEvent(formatEventText(vote, detail))}
          onSpeak={(playing) => demo.setLastEvent(playing ? "正在朗读当前回复" : "已停止朗读")}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3 text-xs text-muted-foreground">
        <span>{demo.lastEvent}</span>
        <button
          type="button"
          onClick={demo.handleReset}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-surface px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
        >
          <RotateCcw aria-hidden="true" className="size-3" />
          <span>重置演示</span>
        </button>
      </div>
    </div>
  );
}
