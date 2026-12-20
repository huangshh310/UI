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
import { BASIC_ATTACHMENTS } from "./data";

export default function AttachmentBasicDemo() {
  const [selected, setSelected] = useState<string | null>(null);
  const [removed, setRemoved] = useState<string[]>([]);
  const items = BASIC_ATTACHMENTS.filter((item) => !removed.includes(item.id));

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      {items.map((item) => (
        <Attachment key={item.id} variant="artifact">
          <AttachmentTrigger
            aria-label={`预览 ${item.name}`}
            onClick={() => setSelected(item.name)}
          />
          <AttachmentMedia>
            {item.image ? (
              <img src={item.image} alt={item.alt ?? item.name} />
            ) : (
              <FileType type={item.ext} variant="solid" size="sm" />
            )}
          </AttachmentMedia>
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
