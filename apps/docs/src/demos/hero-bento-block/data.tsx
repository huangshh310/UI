/**
 * HeroBentoBlock 示例数据。正式组件不内置任何营销文案或特性数据，这里的数据只服务于展示站示例。
 */
import type { HeroBentoData } from "@matt-ui/ui";
import { Layers, ShieldCheck, Zap } from "lucide-react";

export const HERO_MEMBERS: HeroBentoData["members"] = [
  { id: "1", name: "林知远", role: "前端架构", initials: "林", status: "online" },
  { id: "2", name: "周宁", role: "设计系统", initials: "周", status: "online" },
  { id: "3", name: "陈屿", role: "交互设计", initials: "陈" },
  { id: "4", name: "许澄", role: "质量工程", initials: "许" },
];

export const HERO_BENTO_DATA: HeroBentoData = {
  members: HERO_MEMBERS,
  features: [
    {
      id: "workspace",
      icon: <Layers />,
      badges: [{ label: "云端空间", variant: "secondary" }],
      title: "一处整理你的灵感、文档与项目进度",
      description: "从零碎想法到正式发布，在同一块纯净画布上与团队顺畅接力协作。",
      progress: { value: 84, label: "本季度目标完成度" },
      span: 2,
    },
    {
      id: "latency",
      icon: <Zap />,
      badges: [{ label: "P99 响应" }],
      metric: { value: "12ms" },
      title: "几乎零感知的交互反馈",
      description: "原生手势与流畅弹簧动画，让每次操作都有真实的物理触感。",
    },
    {
      id: "offline",
      icon: <ShieldCheck />,
      badges: [{ label: "实时同步中", variant: "success", dot: true }, { label: "桌面与移动端" }],
      title: "端到端本地加密与离线优先",
      description: "所有笔记与画板均支持即时离线读写，联网后毫秒级增量同步到全部设备。",
      span: 3,
    },
  ],
};

/** 模拟 CMS 返回的原始结构：字段命名与组件数据模型不同，由 adapter 负责转换 */
export interface LandingCmsResponse {
  highlights: { slug: string; heading: string; body: string; stat?: string; wide?: boolean }[];
  testimonials: { uid: string; display_name: string }[];
}

export const LANDING_CMS_RESPONSE: LandingCmsResponse = {
  highlights: [
    {
      slug: "tokens",
      heading: "设计 Token 一键同步",
      body: "Figma 变量与代码主题双向对齐。",
      wide: true,
    },
    { slug: "bundle", heading: "按需拆包", body: "只为用到的组件付出体积。", stat: "-38%" },
    {
      slug: "registry",
      heading: "私有 Registry",
      body: "CLI 安装完整源码，二次修改不受约束。",
      wide: true,
    },
    { slug: "a11y", heading: "双主题无障碍", body: "浅色与深色均满足 WCAG AA。", stat: "AA" },
  ],
  testimonials: [
    { uid: "u1", display_name: "Mira Chen" },
    { uid: "u2", display_name: "Tomás Ruiz" },
    { uid: "u3", display_name: "Aiko Sato" },
  ],
};

export const toHeroBento = (response: LandingCmsResponse): HeroBentoData => ({
  features: response.highlights.map((item) => ({
    id: item.slug,
    title: item.heading,
    description: item.body,
    metric: item.stat ? { value: item.stat } : undefined,
    span: item.wide ? 2 : 1,
  })),
  members: response.testimonials.map((person) => ({
    id: person.uid,
    name: person.display_name,
    initials: person.display_name.slice(0, 1),
  })),
});
