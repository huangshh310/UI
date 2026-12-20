"use client";

/**
 * 示例：DecisionInbox 集中处理两个等待拍板的智能体请求。
 * 点击快捷答案后原地闪现绿色确认，整行折叠收起，全部答完进入空态；
 * 回答集合受控，外部按钮可一键重置。
 */
import { DecisionInbox, type DecisionInboxAnswers } from "@matt-ui/ui";
import { useState } from "react";
import { DECISIONS } from "./data";

export default function DecisionInboxBasicDemo() {
  const [log, setLog] = useState("");
  const [answers, setAnswers] = useState<DecisionInboxAnswers>({});

  return (
    <div className="grid w-full max-w-xl gap-2">
      <DecisionInbox
        data={DECISIONS}
        answers={answers}
        onAnswersChange={setAnswers}
        onDecide={(id, optionId) => setLog(`${id} → ${optionId}`)}
        onCustomAnswer={(id, text) => setLog(`${id} → 自定义「${text}」`)}
        onUndo={(id) => setLog(`${id} → 已撤回`)}
      />
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <output className="min-h-4">{log}</output>
        <button
          type="button"
          className="cursor-pointer rounded-md border-0 bg-transparent px-1.5 py-1 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
          onClick={() => {
            setAnswers({});
            setLog("");
          }}
        >
          重置全部回答
        </button>
      </div>
    </div>
  );
}
