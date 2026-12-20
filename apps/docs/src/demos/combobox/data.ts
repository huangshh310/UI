/**
 * Combobox 示例数据：组件不内置任何候选项，这里的数据只服务于展示站示例。
 */
import type { ComboboxOption } from "@matt-ui/ui";

export const MEMBERS = [
  {
    value: "lin",
    label: "林致远",
    description: "设计系统负责人",
    badge: "在线",
    dot: "success" as const,
  },
  {
    value: "zhou",
    label: "周安琪",
    description: "交互与动效工程",
    badge: "在线",
    dot: "success" as const,
  },
  {
    value: "chen",
    label: "陈明轩",
    description: "AI 体验研发",
    badge: "忙碌",
    dot: "warning" as const,
  },
  {
    value: "xu",
    label: "许嘉言",
    description: "无障碍与质量保障",
    badge: "离线",
    dot: "muted" as const,
  },
];

export const FRAMEWORKS = [
  { value: "next", label: "Next.js", description: "React 全栈应用框架", badge: "v16" },
  { value: "vite", label: "Vite", description: "轻量极速前端构建工具", badge: "v7" },
  { value: "remix", label: "Remix", description: "以 Web 标准为核心的路由框架" },
  { value: "astro", label: "Astro", description: "内容站点与孤岛架构", badge: "v5" },
  { value: "expo", label: "Expo", description: "跨端 React 原生工具链" },
];

export const LABEL_OPTIONS: ComboboxOption[] = [
  { value: "bug", label: "缺陷修复", color: "var(--ui-destructive)", keywords: ["bug", "fix"] },
  { value: "perf", label: "性能优化", color: "var(--ui-conflict)", keywords: ["perf", "speed"] },
  { value: "a11y", label: "无障碍", color: "var(--ui-context-file)", keywords: ["a11y", "aria"] },
  { value: "docs", label: "文档补充", color: "var(--ui-trail)", keywords: ["docs"] },
  { value: "security", label: "安全加固", color: "var(--ui-commit-release)", keywords: ["sec"] },
  { value: "design", label: "设计走查", color: "var(--ui-kept)", keywords: ["ui", "ux"] },
];

export const REGION_OPTIONS: ComboboxOption[] = [
  { value: "ap-sh", label: "华东 · 上海", hint: "ap-east-1", group: "亚太区域" },
  { value: "ap-sg", label: "新加坡", hint: "ap-southeast-1", group: "亚太区域" },
  { value: "ap-tyo", label: "东京", hint: "ap-northeast-1", group: "亚太区域" },
  { value: "eu-fra", label: "法兰克福", hint: "eu-central-1", group: "欧洲与北美" },
  { value: "us-iad", label: "美东 · 弗吉尼亚", hint: "us-east-1", group: "欧洲与北美" },
];

export const SKILLS = [
  { value: "react", label: "React", badge: "UI", dot: "signal" as const },
  { value: "typescript", label: "TypeScript", badge: "类型", dot: "signal" as const },
  { value: "tailwind", label: "Tailwind CSS", badge: "样式", dot: "success" as const },
  { value: "nextjs", label: "Next.js", badge: "框架", dot: "muted" as const },
  { value: "motion", label: "Motion", badge: "动效", dot: "warning" as const },
  { value: "playwright", label: "Playwright", badge: "E2E", dot: "success" as const },
];

export const CLASSIC_REVIEWERS: ComboboxOption[] = [
  {
    value: "maya",
    label: "Maya Chen",
    hint: "产品设计师",
    group: "设计",
    avatar: "/demos/comments-panel/lena.jpg",
  },
  {
    value: "jonas",
    label: "Jonas Weber",
    hint: "设计负责人",
    group: "设计",
    avatar: "/demos/comments-panel/jonas.jpg",
  },
  { value: "priya", label: "Priya Raman", hint: "品牌设计师", group: "设计", avatar: true },
  {
    value: "sara",
    label: "Sara Okafor",
    hint: "首席工程师",
    group: "工程",
    avatar: "/demos/comments-panel/mara.jpg",
  },
  {
    value: "leo",
    label: "Leo Martins",
    hint: "前端工程",
    group: "工程",
    avatar: "/demos/comments-panel/noah.jpg",
  },
  {
    value: "nina",
    label: "Nina Petrova",
    hint: "后端工程",
    group: "工程",
    avatar: "/demos/comments-panel/sofia.jpg",
  },
  {
    value: "theo",
    label: "Theo Laurent",
    hint: "产品经理",
    group: "产品",
    avatar: "/demos/comments-panel/theo.jpg",
  },
];

export const REVIEWER_OPTIONS: ComboboxOption[] = [
  {
    value: "maya",
    label: "Maya Chen",
    hint: "产品设计师",
    group: "设计",
    avatar: true,
    keywords: ["design", "product"],
  },
  {
    value: "jonas",
    label: "Jonas Weber",
    hint: "设计负责人",
    group: "设计",
    avatar: true,
    keywords: ["design", "lead"],
  },
  {
    value: "priya",
    label: "Priya Raman",
    hint: "品牌设计师",
    group: "设计",
    avatar: true,
    keywords: ["brand"],
  },
  {
    value: "sara",
    label: "Sara Okafor",
    hint: "首席工程师",
    group: "工程",
    avatar: true,
    keywords: ["staff", "eng"],
  },
  {
    value: "leo",
    label: "Leo Martins",
    hint: "前端工程",
    group: "工程",
    avatar: true,
    keywords: ["frontend"],
  },
  {
    value: "nina",
    label: "Nina Petrova",
    hint: "后端工程",
    group: "工程",
    avatar: true,
    keywords: ["backend"],
  },
  {
    value: "tom",
    label: "Tom Becker",
    hint: "iOS 工程",
    group: "工程",
    avatar: true,
    keywords: ["ios", "mobile"],
  },
  {
    value: "elif",
    label: "Elif Yilmaz",
    hint: "产品经理",
    group: "产品",
    avatar: true,
    keywords: ["pm"],
  },
  {
    value: "daniel",
    label: "Daniel Kim",
    hint: "数据分析",
    group: "产品",
    avatar: true,
    keywords: ["data"],
  },
  {
    value: "claire",
    label: "Claire Wu",
    hint: "项目统筹",
    group: "产品",
    avatar: true,
    keywords: ["ops"],
  },
];

export const MODELS = [
  { value: "matt-pro", label: "Matt Pro 4", badge: "1M" },
  { value: "matt-flash", label: "Matt Flash 3", badge: "极速" },
  { value: "matt-coder", label: "Matt Coder", badge: "编码" },
];
