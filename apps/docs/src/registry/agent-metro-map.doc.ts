import { AgentMetroMapBasic } from "@/demos/agent-metro-map/basic";
import type { ComponentDoc } from "./registry.types";

export const AGENT_METRO_MAP_DOC: ComponentDoc = {
  slug: "agent-metro-map",
  name: "AgentMetroMap",
  description:
    "多智能体运行地铁线路图:每个智能体为一条 45° 八方向彩色线路,每个步骤为一座站点,换乘站标出交接点,像素列车实时推进并支持站点审批。",
  category: "ai",
  registryName: "agent-metro-map",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  usage: `import { AgentMetroMap, type MetroLine, type MetroStation } from "@/components/ui/agent-metro-map";

const stations: MetroStation[] = [
  { id: "brief", label: "Brief", col: 0, row: 1 },
  { id: "split", label: "Split work", col: 1, row: 1 },
  { id: "code", label: "Write fix", col: 2, row: 0, labelSide: "above" },
  { id: "review", label: "Review", col: 3, row: 1 },
  { id: "prod", label: "Production", col: 4, row: 1, status: "waiting" },
];

const lines: MetroLine[] = [
  { id: "planner", name: "Planner", model: "Claude Opus 5.5", stations: ["brief", "split", "review", "prod"], at: "review", status: "running" },
  { id: "coder", name: "Coder", model: "GPT-5.5 Codex", stations: ["split", "code", "review"], status: "done" },
];

export function Release() {
  return <AgentMetroMap title="Ship v2.4" lines={lines} stations={stations} onApprove={(s) => console.log(s.id)} />;
}`,
  createdAt: "2026-12-13",
  specimens: [
    {
      slug: "basic",
      name: "多智能体发布线路图",
      description:
        "六条智能体线路协同推进 v2.4 发布，共享换乘站完成工作交接，像素列车沿已达区间前行；悬停或点击图例聚焦单条线路，点击 Sign-off 可直接批准或拒绝。",
      file: "agent-metro-map/basic.tsx",
      Demo: AgentMetroMapBasic,
    },
  ],
  api: [
    {
      name: "stations",
      type: "MetroStation[]",
      defaultValue: "必填",
      description:
        "站点网格定义 { id, label, col, row, labelSide?, status?, detail?, tools?, duration? }；缺少坐标或重复 id 会自动过滤",
    },
    {
      name: "lines",
      type: "MetroLine[]",
      defaultValue: "必填",
      description:
        "线路列表 { id, name, stations, at?, status?, color?, model?, logo? }；已达区间全彩、未达区间半透明，共享路段并排走线",
    },
    {
      name: "onApprove / onReject",
      type: "(station: MetroStation) => void",
      defaultValue: "—",
      description: "在 status 为 waiting 的站点详情卡中展示批准与拒绝按钮，点击后关闭浮层",
    },
    {
      name: "onSelect",
      type: "(selection: MetroSelection) => void",
      defaultValue: "—",
      description: "打开或关闭站点与线路详情卡时回调，关闭时为 null",
    },
    {
      name: "title",
      type: "string",
      defaultValue: '"智能体运行线路图"',
      description: "卡片标题及 section 区域的可访问名称",
    },
  ],
  accessibility: [
    "每个站点与每条图例线路均为带 aria-expanded 的原生按钮，按 Enter 或 Space 打开详情卡片。",
    "站点按钮播报名称、是否换乘站、经过线路与当前状态；线路按钮播报名称、模型与列车当前站次。",
    "打开待审批站点卡片时自动将焦点移至「批准」按钮；按 Escape 或点击外部关闭并归还焦点。",
    "线路轨迹、列车与装饰标签均标记为 aria-hidden，线路卡片内提供完整顺序站点列表。",
  ],
};
