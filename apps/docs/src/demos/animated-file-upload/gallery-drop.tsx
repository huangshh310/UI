"use client";

import { AnimatedFileUpload } from "@matt-ui/motion";
import {
  Attachment,
  AttachmentActions,
  AttachmentBody,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentRemove,
  AttachmentTitle,
  Button,
} from "@matt-ui/ui";
import { Plus } from "lucide-react";
import { useState } from "react";

interface GalleryItem {
  id: string;
  name: string;
  meta: string;
  src: string;
}

const INITIAL_ITEMS: GalleryItem[] = [
  {
    id: "g1",
    name: "ceramic-glaze.jpg",
    meta: "3.2 MB · 2400×1800",
    src: "/demos/ai-image-reveal/ceramic.jpg",
  },
  {
    id: "g2",
    name: "courtyard-light.jpg",
    meta: "2.8 MB · 2400×1600",
    src: "/demos/ai-image-reveal/courtyard.jpg",
  },
];

const EXTRA_ITEM: GalleryItem = {
  id: "g3",
  name: "coast-mist.jpg",
  meta: "2.4 MB · 2400×1600",
  src: "/demos/ai-image-reveal/coast.jpg",
};

const GalleryRow = ({ item, onRemove }: { item: GalleryItem; onRemove: () => void }) => (
  <Attachment variant="artifact" size="sm">
    <AttachmentMedia>
      <img src={item.src} alt={item.name} />
    </AttachmentMedia>
    <AttachmentBody>
      <AttachmentTitle>{item.name}</AttachmentTitle>
      <AttachmentDescription>{item.meta}</AttachmentDescription>
    </AttachmentBody>
    <AttachmentActions>
      <AttachmentRemove aria-label={`移除 ${item.name}`} onClick={onRemove} />
    </AttachmentActions>
  </Attachment>
);

export default function AnimatedFileUploadGalleryDropDemo() {
  const [items, setItems] = useState<GalleryItem[]>(INITIAL_ITEMS);

  const addSample = () =>
    setItems((prev) => (prev.some((item) => item.id === "g3") ? prev : [...prev, EXTRA_ITEM]));

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <AnimatedFileUpload
        variant="filled"
        compact
        accept="image/*"
        maxSize={10 * 1024 * 1024}
        maxFiles={5}
      />
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">
          已归档样张（{items.length}）
        </span>
        <Button size="sm" variant="ghost" onClick={addSample} disabled={items.length >= 3}>
          <Plus className="size-3.5" aria-hidden="true" />
          <span>添加示例样张</span>
        </Button>
      </div>
      <div className="flex flex-col gap-2">
        {items.map((item) => (
          <GalleryRow
            key={item.id}
            item={item}
            onRemove={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
          />
        ))}
      </div>
    </div>
  );
}
