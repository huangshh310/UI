"use client";

import {
  Attachment,
  AttachmentActions,
  AttachmentBody,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentRemove,
  AttachmentTitle,
  AttachmentTray,
  FileType,
} from "@matt-ui/ui";
import { useState } from "react";
import { POLAROID_ATTACHMENTS } from "./data";

export default function AttachmentPolaroidDemo() {
  const [items, setItems] = useState(POLAROID_ATTACHMENTS);

  return (
    <AttachmentTray layout="grid" label="拍立得灵感样本板" className="justify-center">
      {items.map((item) => (
        <Attachment key={item.id} variant="polaroid">
          <AttachmentMedia>
            {item.image ? (
              <img src={item.image} alt={item.alt ?? item.name} />
            ) : (
              <FileType type={item.ext} variant="solid" size="lg" />
            )}
          </AttachmentMedia>
          <AttachmentBody>
            <AttachmentTitle>{item.name}</AttachmentTitle>
            <AttachmentDescription>{item.meta}</AttachmentDescription>
          </AttachmentBody>
          <AttachmentActions>
            <AttachmentRemove
              aria-label={`移除 ${item.name}`}
              onClick={() => setItems((prev) => prev.filter((entry) => entry.id !== item.id))}
            />
          </AttachmentActions>
        </Attachment>
      ))}
    </AttachmentTray>
  );
}
