"use client";

import {
  Attachment,
  AttachmentActions,
  AttachmentBody,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentRemove,
  AttachmentTitle,
  FileType,
} from "@matt-ui/ui";

const CompactChips = () => (
  <div className="flex flex-wrap items-center gap-2">
    <Attachment size="xs" variant="artifact">
      <AttachmentMedia>
        <img src="/demos/ai-image-reveal/ceramic.jpg" alt="釉面" />
      </AttachmentMedia>
      <AttachmentBody>
        <AttachmentTitle>ceramic.jpg</AttachmentTitle>
      </AttachmentBody>
      <AttachmentActions>
        <AttachmentRemove aria-label="移除 ceramic.jpg" />
      </AttachmentActions>
    </Attachment>
    <Attachment size="xs" variant="glass">
      <AttachmentMedia>
        <FileType type="md" variant="solid" size="mini" />
      </AttachmentMedia>
      <AttachmentBody>
        <AttachmentTitle>CHANGELOG.md</AttachmentTitle>
      </AttachmentBody>
      <AttachmentActions>
        <AttachmentRemove aria-label="移除 CHANGELOG.md" />
      </AttachmentActions>
    </Attachment>
  </div>
);

export default function AttachmentSizesDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Attachment size="default" variant="artifact">
        <AttachmentMedia>
          <FileType type="fig" variant="solid" size="sm" />
        </AttachmentMedia>
        <AttachmentBody>
          <AttachmentTitle>交互原语总览.fig</AttachmentTitle>
          <AttachmentDescription>default · 交付成品大卡 · 24.1 MB</AttachmentDescription>
        </AttachmentBody>
        <AttachmentActions>
          <AttachmentRemove aria-label="移除 交互原语总览.fig" />
        </AttachmentActions>
      </Attachment>
      <Attachment size="sm" variant="glass">
        <AttachmentMedia>
          <FileType type="tsx" variant="light" size="xs" />
        </AttachmentMedia>
        <AttachmentBody>
          <AttachmentTitle>attachment.variants.ts</AttachmentTitle>
          <AttachmentDescription>sm + glass · 磨砂浮舱 · 4.2 KB</AttachmentDescription>
        </AttachmentBody>
        <AttachmentActions>
          <AttachmentRemove aria-label="移除 attachment.variants.ts" />
        </AttachmentActions>
      </Attachment>
      <CompactChips />
    </div>
  );
}
