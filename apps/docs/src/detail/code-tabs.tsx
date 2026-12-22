"use client";

/**
 * 统一代码展示面板：顶部固定文件页签栏与复制按钮，下方为可键盘聚焦的受限高度滚动区。
 * 多文件时提供完整 WAI-ARIA 键盘切换页签；单文件时展示一致的文件名头部与固定复制入口。
 */
import { ScrollArea } from "@base-ui/react/scroll-area";
import { Tabs } from "@base-ui/react/tabs";
import { FileCode } from "lucide-react";
import { useState } from "react";
import { CopyButton } from "./copy-button";

export interface CodeTabFile {
  name: string;
  code: string;
  html: string;
  /** 页签展示文本，缺省时使用 name */
  label?: string;
  /** 复制按钮的无障碍名称，缺省时为「复制 <name>」 */
  copyLabel?: string;
}

interface CodeTabsProps {
  files: readonly CodeTabFile[];
  /** 代码区最大高度类名，默认 max-h-[540px] */
  maxHeightClass?: string;
  /** 代码区最小高度类名 */
  minHeightClass?: string;
}

const FILE_TAB_CLASSES =
  "relative inline-flex shrink-0 cursor-pointer items-center gap-1.5 border-0 bg-transparent px-2.5 py-2.5 font-mono text-xs whitespace-nowrap text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring aria-selected:font-medium aria-selected:text-foreground aria-selected:after:absolute aria-selected:after:inset-x-1.5 aria-selected:after:bottom-0 aria-selected:after:h-0.5 aria-selected:after:rounded-full aria-selected:after:bg-foreground";

const CodeViewport = ({
  file,
  maxHeightClass,
  minHeightClass,
}: {
  file: CodeTabFile;
  maxHeightClass: string;
  minHeightClass?: string;
}) => (
  <ScrollArea.Root className="w-full min-w-0 overflow-hidden">
    <ScrollArea.Viewport
      tabIndex={0}
      aria-label={`${file.name} 代码`}
      data-slot="code-tabs-body"
      className={`${maxHeightClass} ${minHeightClass ?? ""} w-full min-w-0 overflow-auto outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring`}
    >
      {/* 令 .shiki 按最长行自然撑宽，将横纵滚动统一收敛到可键盘聚焦的 ScrollArea.Viewport */}
      <div
        className="[&_.shiki]:w-max [&_.shiki]:min-w-full [&_.shiki]:overflow-visible"
        dangerouslySetInnerHTML={{ __html: file.html }}
      />
    </ScrollArea.Viewport>
  </ScrollArea.Root>
);

const SingleFileView = ({
  file,
  maxHeightClass,
  minHeightClass,
}: {
  file: CodeTabFile;
  maxHeightClass: string;
  minHeightClass?: string;
}) => (
  <div
    data-slot="code-tabs"
    className="max-w-full min-w-0 overflow-hidden rounded-2xl bg-(--site-stage)"
  >
    <div
      data-slot="code-tabs-header"
      className="flex items-center justify-between gap-2 border-b border-border/60 pr-1.5 pl-3.5"
    >
      <span className="inline-flex min-w-0 flex-1 items-center gap-1.5 py-2.5 font-mono text-xs font-medium text-foreground">
        <FileCode aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
        <span className="truncate">{file.label ?? file.name}</span>
      </span>
      <CopyButton text={file.code} label={file.copyLabel ?? `复制 ${file.name}`} />
    </div>
    <CodeViewport file={file} maxHeightClass={maxHeightClass} minHeightClass={minHeightClass} />
  </div>
);

const MultiFileView = ({
  files,
  maxHeightClass,
  minHeightClass,
}: {
  files: readonly CodeTabFile[];
  maxHeightClass: string;
  minHeightClass?: string;
}) => {
  const first = files[0]!;
  const [activeName, setActiveName] = useState(first.name);
  const current = files.find((file) => file.name === activeName) ?? first;

  return (
    <Tabs.Root
      value={current.name}
      onValueChange={(next: string) => setActiveName(next)}
      data-slot="code-tabs"
      className="max-w-full min-w-0 overflow-hidden rounded-2xl bg-(--site-stage)"
    >
      <div
        data-slot="code-tabs-header"
        className="flex items-center justify-between gap-2 border-b border-border/60 pr-1.5 pl-2"
      >
        <Tabs.List
          aria-label="代码文件"
          className="flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {files.map((file) => (
            <Tabs.Tab key={file.name} value={file.name} className={FILE_TAB_CLASSES}>
              <FileCode aria-hidden="true" className="size-3.5 shrink-0 opacity-75" />
              <span>{file.label ?? file.name}</span>
            </Tabs.Tab>
          ))}
        </Tabs.List>
        <div className="shrink-0">
          <CopyButton text={current.code} label={current.copyLabel ?? `复制 ${current.name}`} />
        </div>
      </div>
      {files.map((file) => (
        <Tabs.Panel key={file.name} value={file.name} className="outline-none">
          <CodeViewport
            file={file}
            maxHeightClass={maxHeightClass}
            minHeightClass={minHeightClass}
          />
        </Tabs.Panel>
      ))}
    </Tabs.Root>
  );
};

export const CodeTabs = ({
  files,
  maxHeightClass = "max-h-[540px]",
  minHeightClass,
}: CodeTabsProps) => {
  const first = files[0];
  if (!first) return null;
  if (files.length === 1) {
    return (
      <SingleFileView
        file={first}
        maxHeightClass={maxHeightClass}
        minHeightClass={minHeightClass}
      />
    );
  }
  return (
    <MultiFileView files={files} maxHeightClass={maxHeightClass} minHeightClass={minHeightClass} />
  );
};
