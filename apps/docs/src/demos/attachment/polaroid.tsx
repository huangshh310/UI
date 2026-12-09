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

const INITIAL = [
  {
    id: "coast",
    name: "海岸线光影.jpg",
    meta: "2.8 MB · 照片参考",
    media: <img src="/demos/ai-image-reveal/coast.jpg" alt="海岸线光影" />,
  },
  {
    id: "courtyard",
    name: "中庭材质板.jpg",
    meta: "4.1 MB · 空间样张",
    media: <img src="/demos/ai-image-reveal/courtyard.jpg" alt="中庭材质板" />,
  },
  {
    id: "spec",
    name: "视觉提案_v4.pdf",
    meta: "6.4 MB · 28 页",
    media: <FileType type="pdf" variant="solid" size="lg" />,
  },
];

export default function AttachmentPolaroidDemo() {
  const [items, setItems] = useState(INITIAL);

  return (
    <AttachmentTray layout="grid" label="拍立得灵感样本板" className="justify-center">
      {items.map((item) => (
        <Attachment key={item.id} variant="polaroid">
          <AttachmentMedia>{item.media}</AttachmentMedia>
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
