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
import { UploadCloud } from "lucide-react";
import { useRef, useState } from "react";

interface PickedFile {
  id: string;
  name: string;
  sizeLabel: string;
  ext: string;
}

const formatBytes = (bytes: number) =>
  bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;

const toPickedFiles = (fileList: FileList | null): PickedFile[] =>
  fileList
    ? [...fileList].map((file) => ({
        id: `${file.name}-${file.size}-${Date.now()}`,
        name: file.name,
        sizeLabel: formatBytes(file.size),
        ext: file.name.split(".").at(-1)?.toLowerCase() ?? "file",
      }))
    : [];

const PickedRow = ({ file, onRemove }: { file: PickedFile; onRemove: () => void }) => (
  <Attachment size="sm" variant="artifact">
    <AttachmentMedia>
      <FileType type={file.ext} variant="solid" size="xs" />
    </AttachmentMedia>
    <AttachmentBody>
      <AttachmentTitle>{file.name}</AttachmentTitle>
      <AttachmentDescription>{file.sizeLabel}</AttachmentDescription>
    </AttachmentBody>
    <AttachmentActions>
      <AttachmentRemove aria-label={`移除 ${file.name}`} onClick={onRemove} />
    </AttachmentActions>
  </Attachment>
);

export default function AttachmentFilePickerDemo() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<PickedFile[]>([
    { id: "sample-1", name: "studio-palette.json", sizeLabel: "12 KB", ext: "json" },
  ]);

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <input
        ref={inputRef}
        type="file"
        multiple
        aria-label="选择本地文件"
        className="sr-only"
        onChange={(event) => {
          setFiles((prev) => [...prev, ...toPickedFiles(event.target.files)]);
          event.target.value = "";
        }}
      />
      <Attachment state="idle" variant="artifact">
        <AttachmentTrigger
          aria-label="点击选择本地文件"
          onClick={() => inputRef.current?.click()}
        />
        <AttachmentMedia>
          <UploadCloud className="size-5" aria-hidden="true" />
        </AttachmentMedia>
        <AttachmentBody>
          <AttachmentTitle>点击放入本地文件</AttachmentTitle>
          <AttachmentDescription>自动识别文件类型并生成可交互附件卡</AttachmentDescription>
        </AttachmentBody>
      </Attachment>
      {files.map((file) => (
        <PickedRow
          key={file.id}
          file={file}
          onRemove={() => setFiles((prev) => prev.filter((item) => item.id !== file.id))}
        />
      ))}
    </div>
  );
}
