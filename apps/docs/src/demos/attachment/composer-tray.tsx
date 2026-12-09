"use client";

import {
  Attachment,
  AttachmentActions,
  AttachmentBody,
  AttachmentMedia,
  AttachmentRemove,
  AttachmentTitle,
  AttachmentTray,
  Button,
  FileType,
} from "@matt-ui/ui";
import { ArrowUp, Paperclip } from "lucide-react";
import { useState } from "react";

interface ChipFile {
  id: string;
  name: string;
  image?: string;
  ext?: string;
}

const INITIAL_CHIPS: ChipFile[] = [
  { id: "1", name: "coast-ref.jpg", image: "/demos/ai-image-reveal/coast.jpg" },
  { id: "2", name: "tokens.css", ext: "css" },
  { id: "3", name: "brand-brief.pdf", ext: "pdf" },
];

const EXTRA_POOL: ChipFile[] = [
  { id: "4", name: "courtyard.jpg", image: "/demos/ai-image-reveal/courtyard.jpg" },
  { id: "5", name: "motion-curve.json", ext: "json" },
];

const ComposerChip = ({ chip, onRemove }: { chip: ChipFile; onRemove: () => void }) => (
  <Attachment size="xs" variant="glass">
    <AttachmentMedia>
      {chip.image ? (
        <img src={chip.image} alt={chip.name} />
      ) : (
        <FileType type={chip.ext} variant="solid" size="mini" />
      )}
    </AttachmentMedia>
    <AttachmentBody>
      <AttachmentTitle>{chip.name}</AttachmentTitle>
    </AttachmentBody>
    <AttachmentActions>
      <AttachmentRemove aria-label={`移除 ${chip.name}`} onClick={onRemove} />
    </AttachmentActions>
  </Attachment>
);

export default function AttachmentComposerTrayDemo() {
  const [chips, setChips] = useState<ChipFile[]>(INITIAL_CHIPS);
  const [prompt, setPrompt] = useState("");
  const [poolIndex, setPoolIndex] = useState(0);

  const addSample = () => {
    const next = EXTRA_POOL[poolIndex % EXTRA_POOL.length];
    if (!next) return;
    setChips((prev) => [...prev, { ...next, id: `${next.id}-${Date.now()}` }]);
    setPoolIndex((idx) => idx + 1);
  };

  return (
    <div className="flex w-full max-w-lg flex-col gap-2.5 rounded-3xl border border-solid border-border bg-card p-3 shadow-sm">
      {chips.length > 0 && (
        <AttachmentTray layout="ribbon" label="已挂载对话附件">
          {chips.map((chip) => (
            <ComposerChip
              key={chip.id}
              chip={chip}
              onRemove={() => setChips((prev) => prev.filter((item) => item.id !== chip.id))}
            />
          ))}
        </AttachmentTray>
      )}
      <textarea
        rows={2}
        aria-label="输入创作指令"
        placeholder="结合这些参考样本，生成一套轻盈的卡片光影变量…"
        value={prompt}
        onChange={(event) => setPrompt(event.target.value)}
        className="w-full resize-none border-0 bg-transparent px-1.5 text-sm text-foreground outline-none placeholder:text-muted-foreground"
      />
      <div className="flex items-center justify-between gap-2 pt-1">
        <div className="flex items-center gap-2">
          <Button size="sm" variant="ghost" onClick={addSample}>
            <Paperclip className="size-3.5" aria-hidden="true" />
            <span>添加附件</span>
          </Button>
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {chips.length} 个附件
          </span>
        </div>
        <Button size="icon" aria-label="发送消息">
          <ArrowUp className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
