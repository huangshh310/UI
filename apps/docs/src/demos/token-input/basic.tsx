"use client";

/**
 * 示例：TokenInput 非受控用法，混排自然语言与原子化文件/技能胶囊，实时输出序列化文本；
 * 回车提交经 onSubmit 回调给使用者，清空后显示必填错误提示。
 */
import { TokenInput, serializeTokenValue } from "@matt-ui/ui";
import { useState } from "react";
import { BASIC_SEGMENTS, CONTEXT_TRIGGERS } from "./data";

const TokenInputBasic = () => {
  const [serialized, setSerialized] = useState(() => serializeTokenValue(BASIC_SEGMENTS));
  const [submitted, setSubmitted] = useState<string | null>(null);
  const empty = serialized.trim().length === 0;

  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <TokenInput
        aria-label="结构化任务上下文"
        required
        defaultValue={BASIC_SEGMENTS}
        triggers={CONTEXT_TRIGGERS}
        submitShortcut="enter"
        error={empty ? "请输入任务描述" : undefined}
        hint="键入 @ 插入文件，行首键入 / 插入技能，回车提交"
        onValueChange={(_, text) => setSerialized(text)}
        onSubmit={(_, text) => setSubmitted(text)}
      />
      <div
        data-testid="token-serialized-output"
        className="px-1 font-mono text-xs text-muted-foreground"
      >
        {serialized || "—"}
      </div>
      {submitted !== null && (
        <div className="px-1 text-xs text-muted-foreground">已提交：{submitted}</div>
      )}
    </div>
  );
};

export default TokenInputBasic;
