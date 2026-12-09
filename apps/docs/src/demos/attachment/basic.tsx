"use client";

import {
  Attachment,
  AttachmentActions,
  AttachmentBody,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentRemove,
  AttachmentTitle,
  AttachmentTrigger,
  FileType,
} from "@matt-ui/ui";
import { useState } from "react";

const INITIAL = [
  {
    id: "fig",
    name: "品牌空间系统.fig",
    meta: "14.8 MB · Figma 画布",
    media: <FileType type="fig" variant="solid" size="sm" />,
  },
  {
    id: "photo",
    name: "陶瓷釉面样张.jpg",
    meta: "3.2 MB · 2400×1800",
    media: <img src="/demos/ai-image-reveal/ceramic.jpg" alt="陶瓷釉面样张" />,
  },
];

export default function AttachmentBasicDemo() {
  const [selected, setSelected] = useState<string | null>(null);
  const [removed, setRemoved] = useState<string[]>([]);
  const items = INITIAL.filter((item) => !removed.includes(item.id));

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      {items.map((item) => (
        <Attachment key={item.id} variant="artifact">
          <AttachmentTrigger
            aria-label={`预览 ${item.name}`}
            onClick={() => setSelected(item.name)}
          />
          <AttachmentMedia>{item.media}</AttachmentMedia>
          <AttachmentBody>
            <AttachmentTitle>{item.name}</AttachmentTitle>
            <AttachmentDescription>{item.meta}</AttachmentDescription>
          </AttachmentBody>
          <AttachmentActions>
            <AttachmentRemove
              aria-label={`移除 ${item.name}`}
              onClick={() => setRemoved((prev) => [...prev, item.id])}
            />
          </AttachmentActions>
        </Attachment>
      ))}
      {selected && (
        <p className="m-0 px-1 font-mono text-xs text-muted-foreground">已选中预览：{selected}</p>
      )}
    </div>
  );
}
