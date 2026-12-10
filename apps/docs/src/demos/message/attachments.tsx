"use client";

/**
 * 示例：Message 附件气泡——气泡内嵌图片卡片与文档下载卡片，
 * 媒体网格 + 文件名/大小/类型图标，附已读回执。
 */
import { Message, MessageContent, MessageReceipt } from "@matt-ui/ui";
import { FileSpreadsheet, FileText, Image as ImageIcon } from "lucide-react";

const GRID_TILES = ["bg-signal/25", "bg-primary/20", "bg-muted-foreground/15", "bg-destructive/15"];

const ImageCard = () => (
  <div className="overflow-hidden rounded-xl border border-solid border-border bg-card">
    <div className="grid grid-cols-2 gap-px bg-border">
      {GRID_TILES.map((tile) => (
        <div key={tile} className={`h-16 ${tile}`} />
      ))}
    </div>
    <div className="flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground">
      <ImageIcon aria-hidden="true" className="size-3.5" />
      <span className="font-medium text-foreground">压测监控看板截图.png</span>
      <span>1.8 MB</span>
    </div>
  </div>
);

const DocCard = ({ icon, name, meta }: { icon: React.ReactNode; name: string; meta: string }) => (
  <a
    href="#下载"
    onClick={(event) => event.preventDefault()}
    className="flex items-center gap-3 rounded-xl border border-solid border-border bg-card px-3.5 py-3 transition-colors duration-(--ui-duration-fast) hover:border-foreground/25"
  >
    <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
      {icon}
    </span>
    <span className="flex min-w-0 flex-col">
      <span className="truncate text-[13px] font-medium text-foreground">{name}</span>
      <span className="text-[11px] text-muted-foreground">{meta}</span>
    </span>
    <span className="ml-auto text-[11px] font-medium text-info">下载</span>
  </a>
);

export default function MessageAttachmentsDemo() {
  return (
    <div className="flex flex-col gap-6 px-2 py-4">
      <Message from="user">
        <MessageContent>
          <span className="mb-2 block">这是昨晚高峰期的四张监控截图，你看下库存服务的曲线。</span>
          <ImageCard />
        </MessageContent>
        <MessageReceipt status="read" time="09:41" />
      </Message>
      <Message from="assistant" author="Matt AI" model="Matt Pro 4" timestamp="09:42">
        <MessageContent>
          库存服务在 23:40
          左右写延迟尖峰和行锁等待完全同步，证实了扣减热点判断。我把根因分析和整改优先级整理成了两份文档，可以直接拿去评审。
        </MessageContent>
        <div className="mt-2 flex max-w-md flex-col gap-2">
          <DocCard
            icon={<FileText aria-hidden="true" className="size-4" />}
            name="结算链路压测根因分析.md"
            meta="Markdown · 24 KB · 刚刚生成"
          />
          <DocCard
            icon={<FileSpreadsheet aria-hidden="true" className="size-4" />}
            name="库存分片改造工时评估.csv"
            meta="CSV · 6 KB · 刚刚生成"
          />
        </div>
      </Message>
    </div>
  );
}
