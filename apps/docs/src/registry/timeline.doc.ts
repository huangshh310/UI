/**
 * Timeline 的文档数据：示例清单、API 表格、可访问性说明。
 */
import TimelineBasicDemo from "@/demos/timeline/basic";
import TimelineGitActivityDemo from "@/demos/timeline/git-activity";
import TimelineHorizontalDemo from "@/demos/timeline/horizontal";
import type { ComponentDoc } from "./registry.types";

export const TIMELINE_DOC: ComponentDoc = {
  slug: "timeline",
  name: "Timeline",
  description:
    "只读里程碑与活动流时间轴，步骤推进完全由外部 value 控制，支持竖向/横向排布、自定义节点指标与 completed/current/pending 三态高亮。",
  category: "display",
  registryName: "timeline",
  dependencies: ["class-variance-authority", "lucide-react", "clsx", "tailwind-merge"],
  usage: `import { Timeline, TimelineItem, TimelineIndicator, TimelineSeparator, TimelineContent, TimelineTitle } from "@/components/ui/timeline";

export function Demo() {
  return (
    <Timeline value={3}>
      <TimelineItem step={1}>
        <TimelineIndicator />
        <TimelineSeparator />
        <TimelineContent>
          <TimelineTitle>已下单</TimelineTitle>
        </TimelineContent>
      </TimelineItem>
    </Timeline>
  );
}`,
  createdAt: "2026-12-09",
  specimens: [
    {
      slug: "basic",
      name: "订单履约状态轴",
      description: "受控 value 驱动进度推进，当前步骤环形高亮，已完成步骤实心主色对勾。",
      file: "timeline/basic.tsx",
      Demo: TimelineBasicDemo,
    },
    {
      slug: "git-activity",
      name: "仓库活动流",
      description: "每个节点覆盖自定义图标，进行中的部署以旋转 spinner 呈现，配相对时间戳。",
      file: "timeline/git-activity.tsx",
      Demo: TimelineGitActivityDemo,
      directory: false,
    },
    {
      slug: "horizontal",
      name: "版本里程碑横轴",
      description: '使用 orientation="horizontal"，连接线在节点上方、里程碑横向均匀排布。',
      file: "timeline/horizontal.tsx",
      Demo: TimelineHorizontalDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "value",
      type: "number",
      defaultValue: "—",
      description:
        "受控当前进度步（1 起计）：step < value 为 completed，step === value 为 current，其余 pending；传 0 表示全部未完成",
    },
    {
      name: "defaultValue",
      type: "number",
      defaultValue: "1",
      description: "非受控初始进度步",
    },
    {
      name: "orientation",
      type: '"vertical" | "horizontal"',
      defaultValue: '"vertical"',
      description: "排布方向：竖向连接线在左，横向连接线在上",
    },
    {
      name: "step",
      type: "number",
      defaultValue: "必填",
      description: "TimelineItem 的步骤序号（1 起计），与根的 value 比较决定完成状态",
    },
    {
      name: "children",
      type: "ReactNode",
      defaultValue: "—",
      description: "TimelineIndicator 的自定义节点内容（图标/头像/spinner），优先于默认圆点与对勾",
    },
  ],
  accessibility: [
    "根使用 ol/li 有序列表语义，步骤顺序对屏幕阅读器自然可读。",
    "纯展示型组件：节点不携带 tabindex，内容中的链接保持天然键盘可达，不画蛇添足。",
    "连接线与默认圆点为 aria-hidden 装饰元素，状态通过文本内容与结构传达。",
    "current 脉冲动效遵循 motion-reduce 降级，减弱动效偏好下静止呈现。",
  ],
};
