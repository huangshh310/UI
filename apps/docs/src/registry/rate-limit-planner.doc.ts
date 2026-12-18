import { RateLimitPlannerBasicDemo } from "@/demos/rate-limit-planner/basic";
import { RateLimitPlannerClassicDemo } from "@/demos/rate-limit-planner/classic";
import { RateLimitPlannerExtensionsDemo } from "@/demos/rate-limit-planner/extensions";
import type { ComponentDoc } from "./registry.types";

export const RATE_LIMIT_PLANNER_DOC: ComponentDoc = {
  slug: "rate-limit-planner",
  name: "Rate Limit Planner",
  category: "ai",
  registryName: "rate-limit-planner",
  createdAt: "2026-12-18",
  dependencies: ["lucide-react", "clsx", "tailwind-merge"],
  description:
    "24 小时 AI 任务限流排期器：基于余弦爬坡与指数半衰期模型叠加负载曲线，以红色斜线标出超限窗口；默认提供拖拽/键盘微调、悬浮任务贡献拆解、排期前虚线预演与单步撤销，按需启用多维度限流（TPM/RPM/并发）、多配额池分流、阶梯限额与禁排时段、时间窗/锁钉优先级约束及倍率扩容模拟。",
  usage: `import { RateLimitPlanner, type PlannedRun } from "@/components/ui/rate-limit-planner";
import { useState } from "react";

export function Demo() {
  const [runs, setRuns] = useState<PlannedRun[]>([
    { id: "triage", name: "收件箱分诊", start: 480, peak: 46_000, rise: 30, halfLife: 60 },
    { id: "research", name: "线索调研", start: 890, peak: 82_000, rise: 60, halfLife: 90 },
    { id: "report", name: "报告生成", start: 930, peak: 74_000, rise: 40, halfLife: 60 },
  ]);

  return (
    <RateLimitPlanner
      runs={runs}
      onRunsChange={setRuns}
      limit={120_000}
      buffer={0.8}
      startHour={6}
      now={630}
      checkpoint={{ at: 1380, label: "夜间批处理" }}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 风格与超限窗口一键化解",
      description:
        "默认 Clean 视觉预设：展示运行中锁定任务扫光、红色斜线超限区、图表悬浮多任务贡献拆解、悬停“错峰排期 / 移至”虚线预演与单步撤销。",
      file: "rate-limit-planner/basic.tsx",
      Demo: RateLimitPlannerBasicDemo,
    },
    {
      slug: "classic",
      name: "Classic 风格与实测曲线对比",
      description:
        '使用 surface="classic" 柔和圆角与胶囊徽标，并传入 actual 实测采样点：now 时刻前绘制平滑实测实线，之后绘制计划虚线，并在底部汇总实测与计划偏差。',
      file: "rate-limit-planner/classic.tsx",
      Demo: RateLimitPlannerClassicDemo,
      directory: false,
    },
    {
      slug: "extensions",
      name: "全量调度扩展：多池分流、多维限流与约束模拟",
      description:
        "按需启用多配额池切换与跨池分流建议（pools）、TPM/RPM/并发多维度联合校验（metrics）、分段动态限额（limitSchedule）与禁排时段（blackoutWindows）、任务执行时间窗/手动锁钉/优先级（window/pinned/priority）、工作日/周末切换与限额倍率扩容模拟（capacityScales）。",
      file: "rate-limit-planner/extensions.tsx",
      Demo: RateLimitPlannerExtensionsDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "runs / defaultRuns / onRunsChange",
      type: "readonly PlannedRun[] / readonly PlannedRun[] / (runs) => void",
      defaultValue: "无",
      description:
        "排期任务列表，支持 id、name、start、peak、rpm、concurrency、rise、halfLife、color、days、pool、pinned、priority 与 window 执行区间。",
    },
    {
      name: "limit / buffer / startHour / limitSchedule / blackoutWindows",
      type: "number / number / number / RateLimitScheduleSegment[] / RateLimitBlackoutWindow[]",
      defaultValue: "limit 必填 / 0.8 / 6 / 无 / 无",
      description:
        "基础限流上限、安全缓冲线比例、起始整点、按时段变化的阶梯限额及需避开的禁排窗口。",
    },
    {
      name: "metrics / activeMetric / pools / activePool",
      type: "RateLimitMetricsConfig / RateLimitMetric / RateLimitPool[] / string",
      defaultValue: '仅 TPM / "tpm" / 无 / 首个配额池',
      description:
        "多维度限流（TPM/RPM/并发）联合优化配置，以及多供应商配额池切换与底栏跨池分流建议。",
    },
    {
      name: "now / actual / checkpoint / pinnable",
      type: "number / readonly number[] / { at, label } / boolean",
      defaultValue: "无 / 无 / 无 / false",
      description:
        "当前时刻（早于 now 的任务自动锁定为运行中）、实测流量采样序列、检查点参考线与是否允许手动锁钉任务。",
    },
    {
      name: "today / showDayToggle / capacityScales / costPerMillionTokens / surface",
      type: '"weekdays"|"weekend" / boolean / number[] / number / "clean"|"classic"',
      defaultValue: '"weekdays" / 自动 / 无 / 无 / "clean"',
      description:
        "工作日/周末切换、What-if 限额倍率扩容模拟器、百万 Token 单价成本估算与 Clean/Classic 视觉表面。",
    },
  ],
  accessibility: [
    '每条任务轨采用 role="slider" 语义按钮，支持 ← / →（15 分钟）、Shift+← / → 与 PageUp / PageDown（1 小时）、Home / End（自动受任务 window 区间约束）、Enter 打开设置弹层与 Delete 移除任务。',
    '正在运行或手动锁钉的任务声明 aria-disabled="true" 阻止误拖；所有工具条切换组使用语义化 <fieldset> + aria-pressed，底栏摘要通过 aria-live="polite" 即时播报状态。',
    "超限状态、禁排时段与预演方案均同时通过纹理/虚线与文字标签传达；运行扫光、排期滑移与弹层过渡均遵循 prefers-reduced-motion。",
  ],
};
