/**
 * 公开类型：直接展示组件目录中的 <name>.types.ts，与安装到项目中的类型声明一致，可一键复制。
 */
import { ScrollArea } from "@matt-ui/ui";
import { CopyButton } from "./copy-button";

export const TypesBlock = ({ code, html }: { code: string; html: string }) => (
  <section
    data-testid="types-block"
    aria-labelledby="types-title"
    className="rounded-3xl bg-(--site-surface) p-6 shadow-xs"
  >
    <div className="mb-4 flex items-center justify-between gap-4">
      <h2 id="types-title" className="text-lg font-semibold tracking-tight">
        类型
      </h2>
      <CopyButton text={code} label="复制类型定义" />
    </div>
    <ScrollArea
      orientation="both"
      className="max-h-[520px] rounded-2xl bg-(--site-stage)"
      viewportClassName="max-h-[520px] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
    >
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </ScrollArea>
  </section>
);
