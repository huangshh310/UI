"use client";

import {
  Button,
  InlineDiff,
  diffWords,
  type InlineDiffChoice,
  type InlineDiffHandle,
} from "@matt-ui/ui";
import { useRef, useState } from "react";
import { MEETING_ORIGINAL, MEETING_SUGGESTED } from "./data";

const changes = diffWords(MEETING_ORIGINAL, MEETING_SUGGESTED);

export default function InlineDiffControls() {
  const review = useRef<InlineDiffHandle>(null);
  const [choices, setChoices] = useState<InlineDiffChoice[]>([]);
  const [draft, setDraft] = useState(MEETING_ORIGINAL);
  const reviewed = choices.filter((choice) => choice !== null).length;
  return (
    <div className="mx-auto grid w-full max-w-[520px] gap-4">
      <InlineDiff
        ref={review}
        changes={changes}
        choices={choices}
        onChoicesChange={setChoices}
        onChange={setDraft}
      />
      <output className="text-sm text-muted-foreground">
        已处理 {reviewed} 条　当前草稿　{draft}
      </output>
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
