"use client";

import {
  Attachment,
  AttachmentActions,
  AttachmentBody,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentRemove,
  AttachmentTitle,
  Button,
  FileType,
  type AttachmentState,
} from "@matt-ui/ui";
import { Plus, RotateCcw } from "lucide-react";
import { useState } from "react";

const IdleAndProcessingRows = () => (
  <>
    <Attachment state="idle" size="sm">
      <AttachmentMedia>
        <Plus className="size-4" aria-hidden="true" />
      </AttachmentMedia>
      <AttachmentBody>
        <AttachmentTitle>拖入或选择设计素材</AttachmentTitle>
        <AttachmentDescription>支持 PNG / SVG / PDF · 单文件 ≤ 25 MB</AttachmentDescription>
      </AttachmentBody>
    </Attachment>
    <Attachment state="processing" size="sm">
      <AttachmentMedia>
        <FileType type="pdf" variant="light" size="xs" glyph />
      </AttachmentMedia>
      <AttachmentBody>
        <AttachmentTitle>设计规范解析.pdf</AttachmentTitle>
        <AttachmentDescription>正在提取语义色与字号刻度…</AttachmentDescription>
      </AttachmentBody>
    </Attachment>
  </>
);

const RetryRow = ({ state, onRetry }: { state: AttachmentState; onRetry: () => void }) => (
  <Attachment state={state} size="sm">
    <AttachmentMedia>
      <FileType type="zip" variant="light" size="xs" />
    </AttachmentMedia>
    <AttachmentBody>
      <AttachmentTitle>字体资源归档.zip</AttachmentTitle>
      <AttachmentDescription>
        {state === "error" ? "网络中断 · 点击右侧重试" : "已重新同步 · 9.4 MB"}
      </AttachmentDescription>
    </AttachmentBody>
    <AttachmentActions>
      {state === "error" && (
        <Button size="sm" variant="ghost" aria-label="重试上传 字体资源归档.zip" onClick={onRetry}>
          <RotateCcw className="size-3.5" aria-hidden="true" />
          <span>重试</span>
        </Button>
      )}
      <AttachmentRemove aria-label="移除 字体资源归档.zip" />
    </AttachmentActions>
  </Attachment>
);

export default function AttachmentUploadQueueDemo() {
  const [progress, setProgress] = useState(64);
  const [retryState, setRetryState] = useState<AttachmentState>("error");
  const advance = () => setProgress((value) => (value >= 100 ? 28 : Math.min(100, value + 24)));

  return (
    <div className="flex w-full max-w-md flex-col gap-2.5">
      <IdleAndProcessingRows />
      <Attachment state={progress >= 100 ? "done" : "uploading"} progress={progress} size="sm">
        <AttachmentMedia>
          <img src="/demos/ai-image-reveal/dunes.jpg" alt="沙丘纹理渲染" />
        </AttachmentMedia>
        <AttachmentBody>
          <AttachmentTitle>沙丘光线渲染.exr</AttachmentTitle>
          <AttachmentDescription>
            {progress >= 100 ? "上传完成 · 18.6 MB" : `液态同步中 · ${progress}%`}
          </AttachmentDescription>
        </AttachmentBody>
        <AttachmentActions>
          <Button size="sm" variant="ghost" onClick={advance}>
            {progress >= 100 ? "重演" : "+24%"}
          </Button>
        </AttachmentActions>
      </Attachment>
      <RetryRow state={retryState} onRetry={() => setRetryState("done")} />
    </div>
  );
}
