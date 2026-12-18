"use client";

import { Button, InlineDiff, diffWords, type InlineDiffHandle } from "@matt-ui/ui";
import { useRef, useState } from "react";

const original = "会议改在周四下午举行，地点在二楼。";
const changes = diffWords(original, "会议改在周五上午举行，地点在三楼。");

export function InlineDiffControls() {
  const review = useRef<InlineDiffHandle>(null);
  const [draft, setDraft] = useState(original);
  return (
    <div className="mx-auto grid w-full max-w-[520px] gap-4">
      <InlineDiff ref={review} changes={changes} onChange={setDraft} />
      <output className="text-sm text-muted-foreground">当前草稿　{draft}</output>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => review.current?.accept(0)}>采纳首条</Button>
        <Button variant="outline" onClick={() => review.current?.undo()}>
          撤销上一步
        </Button>
        <Button variant="outline" onClick={() => review.current?.reset()}>
          恢复原稿
        </Button>
      </div>
    </div>
  );
}
