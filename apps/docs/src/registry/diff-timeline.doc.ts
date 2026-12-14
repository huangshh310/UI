/**
 * DiffTimeline 的文档数据：动态示例、API 表格与可访问性说明。
 */
import { DiffTimelineBasic } from "@/demos/diff-timeline/basic";
import type { ComponentDoc } from "./registry.types";

export const DIFF_TIMELINE_DOC: ComponentDoc = {
  slug: "diff-timeline",
  name: "Diff Timeline",
  description:
    "以叠加面积曲线与逐文件差异条回放智能体运行：新增与删除随时间累积、净值虚线贯穿其间，悬停或键盘浏览每条编辑的差异，实时模式播报当前文件并点亮端点。",
  category: "ai",
  registryName: "diff-timeline",
  dependencies: ["lucide-react", "clsx", "tailwind-merge"],
  usage: `import { DiffTimeline } from "@/components/ui/diff-timeline";

export function PullRequestRun({ edits, elapsed, running }) {
  return (
    <DiffTimeline
      agent={{ id: "frontend", name: "Frontend agent" }}
      context="PR #214"
      edits={edits}
      elapsed={elapsed}
      live={running}
    />
  );
}`,
  createdAt: "2026-12-14",
  specimens: [
    {
      slug: "basic",
      name: "PR 回放与实时运行",
      description:
        "Frontend agent 在 PR #214 中依次编辑 7 个文件：实时状态推进时间轴，曲线端点与像素标记呼吸，文件行依次进入、差异条逐段生长；到达 3:46 后停留片刻并自动重播，开启减少动态效果时直接展示完成态。",
      file: "diff-timeline/basic.tsx",
      Demo: DiffTimelineBasic,
    },
  ],
  api: [
    {
      name: "agent",
      type: "DiffTimelineAgent",
      defaultValue: "必填",
      description: "代理身份 { id, name }；id 稳定决定 3×3 像素标记的图案与色调",
    },
    {
      name: "context",
      type: "string",
      defaultValue: "—",
      description: "名称后的安静上下文文本，例如 PR 编号",
    },
    {
      name: "edits",
      type: "DiffEdit[]",
      defaultValue: "必填",
      description:
        "编辑序列：{ at（秒）, file, added, removed, diff? }；时间轴与数量比例尺取自全部编辑，播放中不会回缩",
    },
    {
      name: "elapsed",
      type: "number",
      defaultValue: "最后一次编辑时间",
      description: "运行已进行的秒数；晚于该时刻的编辑保持隐藏",
    },
    {
      name: "live",
      type: "boolean",
      defaultValue: "false",
      description:
        "仍在写入：像素标记闪烁、曲线端点呼吸、绘制当前时间游标，状态行播报正在编辑的文件",
    },
    {
      name: "duration",
      type: "number",
      defaultValue: "运行时长向上取整到整分钟",
      description: "时间轴总长度（秒）",
    },
    {
      name: "maxRows",
      type: "number",
      defaultValue: "7",
      description: "文件列表滚动前显示的行数，卡片高度保持不变",
    },
    {
      name: "openEdit",
      type: "number | null",
      defaultValue: "—",
      description: "受控打开的编辑在 edits 数组中的索引；null 表示关闭",
    },
    {
      name: "defaultOpenEdit",
      type: "number | null",
      defaultValue: "null",
      description: "非受控模式下初始打开的编辑索引",
    },
    {
      name: "onOpenEditChange",
      type: "(index: number | null) => void",
      defaultValue: "—",
      description: "悬停图表、键盘步进或 Esc 关闭导致打开的编辑变化时触发",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "追加到卡片根节点的类名",
    },
  ],
  accessibility: [
    "图表是单个可聚焦分组（role=group），方向键逐条浏览编辑，Home/End 跳到首尾，Esc 关闭差异浮层。",
    "差异浮层是常驻的 polite live region：打开时读出文件、时间、累计增删与变更行；live 状态行也使用 role=status 播报当前文件。",
    "悬停文件行会在图表基线上标出该文件的每次编辑，并用数据属性同步激活状态，颜色不是唯一线索。",
    "计数带完整 aria-label，窄容器下视觉切换为 4.8k 紧凑格式；路径在 440px 以下隐藏目录但保留完整无障碍名称。",
    "动效全部包在 prefers-reduced-motion: no-preference 中，行进入、差异条生长、端点呼吸与像素闪烁在减少动态效果时关闭。",
  ],
};
