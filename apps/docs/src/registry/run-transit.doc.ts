import type { ComponentDoc } from "./registry.types";

export const RUN_TRANSIT_DOC: ComponentDoc = {
  slug: "run-transit",
  name: "Run Transit",
  category: "ai",
  registryName: "run-transit",
  createdAt: "2026-12-20",
  description:
    "以航线追踪卡片形式展示单个 AI Agent 迁移、同步或部署任务的起止端点、预计剩余时间/完成耗时与携带代理像素标识的渐变进度条。",
  usage: `import { RunTransit } from "@/components/ui/run-transit";

export function Demo() {
  return (
    <RunTransit
      title="客户数据迁移"
      agent={{ id: "migrator", name: "迁移代理" }}
      from={{ code: "Postgres", label: "prod-eu-1" }}
      to={{ code: "Supabase", label: "eu-central-1" }}
      progress={0.62}
      eta={320_000}
      formatDuration={(ms) => \`\${Math.ceil((ms ?? 0) / 60_000)} 分钟\`}
      labels={{ action: "打开日志", eta: "剩余" }}
      onAction={() => openRunLog("migrator")}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 实时迁移进度与完成切换",
      description:
        "实时推进迁移进度、倒数 ETA，并在抵达 100% 时平滑切换为 DONE 完成耗时胶囊；点击右上角动作按钮可打开日志详情。",
      file: "run-transit/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic · 托盘卡片与多状态切换",
      description:
        "采用浅灰外托盘包裹内嵌进度面板的 Classic 外观，点击右上角按钮可在 running / done / failed 状态间切换。",
      file: "run-transit/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "from",
      type: "{ code: string; label?: string }",
      defaultValue: "必填",
      description: "迁移起点名称与环境副标签，窄屏下自动省略并保留 title 悬浮提示。",
    },
    {
      name: "to",
      type: "{ code: string; label?: string }",
      defaultValue: "必填",
      description: "迁移终点名称与环境副标签。",
    },
    {
      name: "progress",
      type: "number",
      defaultValue: "必填",
      description: "任务进度（0–1），内部自动钳制越界值与 NaN。",
    },
    {
      name: "eta",
      type: "number",
      defaultValue: "—",
      description: "运行中剩余毫秒数。",
    },
    {
      name: "took",
      type: "number",
      defaultValue: "—",
      description: "完成后总耗时毫秒数。",
    },
    {
      name: "status",
      type: '"running" | "paused" | "done" | "failed"',
      defaultValue: '"running"',
      description:
        "运行状态：running 启用扫光与像素闪烁，done 切换绿字耗时，failed 切警示色进度条。",
    },
    {
      name: "agent",
      type: "{ id: string; name: string }",
      defaultValue: "必填",
      description: "代理标识（id 用于生成确定性像素微标，name 用于进度条无障碍名称）。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: "labels.title",
      description: "顶栏标题。",
    },
    {
      name: "icon",
      type: "ReactNode",
      defaultValue: "路线图标",
      description: "顶栏自定义图标。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "选择一体白底卡片（clean）或外托盘嵌套面板（classic）外观。",
    },
    {
      name: "formatDuration",
      type: "(ms: number | undefined) => string",
      defaultValue: '"10M 06S" 格式',
      description: "覆盖状态胶囊与无障碍名称中的时长格式。",
    },
    {
      name: "labels",
      type: "Partial<RunTransitLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖默认标题、动作按钮、状态胶囊前缀与进度条无障碍名称模板。",
    },
    {
      name: "onAction",
      type: "() => void",
      defaultValue: "—",
      description: "点击右上角动作按钮时触发；未提供时不渲染按钮。",
    },
  ],
  accessibility: [
    '进度条采用 role="progressbar" 并声明 aria-valuemin、aria-valuemax、aria-valuenow 与包含起止点及剩余时间的完整 aria-label。',
    '端点名称设置 dir="auto" 与 title 悬浮提示，窄屏省略时仍可获取完整信息。',
    "遵循 prefers-reduced-motion：减弱动态效果时关闭渐变扫光、像素点阵闪烁与胶囊切换动画。",
  ],
};
