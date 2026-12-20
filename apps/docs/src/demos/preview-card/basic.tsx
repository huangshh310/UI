/**
 * 示例：PreviewCard 的基本用法。
 */
import { PreviewCard } from "@matt-ui/ui";

const PreviewCardBasic = () => (
  <PreviewCard trigger={<a href="#preview">查看工作区</a>}>
    <div className="space-y-1">
      <p className="m-0 text-sm font-semibold">matt-ui 工作区</p>
      <p className="m-0 text-xs text-muted-foreground">24 位成员 · 128 个组件 · 今日更新 6 次</p>
    </div>
  </PreviewCard>
);

export default PreviewCardBasic;
