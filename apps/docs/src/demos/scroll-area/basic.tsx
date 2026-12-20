/**
 * 示例：ScrollArea 的基本用法。
 */
import { ScrollArea } from "@matt-ui/ui";

const items = Array.from({ length: 14 }, (_, index) => `同步任务 ${index + 1}`);

const ScrollAreaBasic = () => (
  <ScrollArea height={180} width={280} className="rounded-xl border border-solid border-border/70">
    <div className="space-y-1 p-3">
      {items.map((item) => (
        <div key={item} className="rounded-lg px-3 py-2 text-sm hover:bg-accent">
          {item}
        </div>
      ))}
    </div>
  </ScrollArea>
);

export default ScrollAreaBasic;
