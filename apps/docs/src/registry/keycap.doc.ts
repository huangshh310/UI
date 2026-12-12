/**
 * Keycap 的文档数据：示例清单、API 表格、可访问性说明。
 */
import { KeycapBasic } from "@/demos/keycap/basic";
import { KeycapInteractive } from "@/demos/keycap/interactive";
import { KeycapTeaching } from "@/demos/keycap/teaching";
import type { ComponentDoc } from "./registry.types";

export const KEYCAP_DOC: ComponentDoc = {
  slug: "keycap",
  name: "Keycap",
  description:
    "3D 凸起的实体键帽：浅色顶面叠在深色裙边上，按压快进压下、松开以过冲缓动回弹。与静态的 Kbd 标签不同，Keycap 画的是「要按下去的那颗键」，可做教学展示也可真的点击。",
  category: "display",
  registryName: "keycap",
  dependencies: ["class-variance-authority", "clsx", "tailwind-merge"],
  usage: `import { Keycap } from "@/components/ui/keycap";

export function Demo() {
  return <Keycap interactive onClick={() => run()}>⌘</Keycap>;
}`,
  createdAt: "2026-12-12",
  specimens: [
    {
      slug: "keycap-basic",
      name: "静态展示",
      description: "符号键、字母键与词键混排，sm/md/lg 三个尺寸阶梯。",
      file: "keycap/basic.tsx",
      Demo: KeycapBasic,
    },
    {
      slug: "keycap-interactive",
      name: "可按压键帽",
      description: "interactive 键帽渲染为语义按钮，鼠标与键盘都能按下，快进慢回。",
      file: "keycap/interactive.tsx",
      Demo: KeycapInteractive,
    },
    {
      slug: "keycap-teaching",
      name: "教学序列",
      description: "受控按压 + pending 半透明待命，逐步引导完成组合快捷键的肌肉记忆。",
      file: "keycap/teaching.tsx",
      Demo: KeycapTeaching,
    },
  ],
  api: [
    {
      name: "interactive",
      type: "boolean",
      defaultValue: "false",
      description:
        '交互模式：渲染为 <button type="button">，按压反馈跟随 active 伪类自动触发；纯展示模式渲染 span。',
    },
    {
      name: "pressed",
      type: "boolean",
      defaultValue: "false",
      description: "受控按压态：帽面压下 3px 露出完整裙边，松开后以过冲缓动回弹。",
    },
    {
      name: "pending",
      type: "boolean",
      defaultValue: "false",
      description: "半透明待激活态，用于教学序列中尚未按下的键位槽。",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: "尺寸阶梯：帽面 8/12/16（间距单位），正方形键帽、词键按内容加宽。",
    },
    {
      name: "children",
      type: "ReactNode",
      defaultValue: "—",
      description: "键帽内容：符号字符、字母、词键文案或图标。",
    },
    {
      name: "onClick / className / aria-*",
      type: 'ComponentProps<"button">',
      defaultValue: "—",
      description: "React 19 契约透传 ref 与原生属性。",
    },
  ],
  accessibility: [
    'interactive 模式渲染语义 <button type="button">，键盘可聚焦（空格/回车触发按压）并带焦点环；纯展示模式为 span，不进入 tab 序列。',
    "键帽字符本身是文本内容，辅助技术直接读出；图标键帽请通过 aria-label 提供按键名称。",
    "reduced-motion 下按压位移直接切换、无过冲回弹动画（时长 Token 全局降级 + motion-reduce 双保险）。",
    "与 Kbd 的分工：Kbd 是静态键帽样式标签（语义 <kbd>、紧贴行内文本），Keycap 是带按压行程的实体键帽，用于教学与可点击的按键操作。",
  ],
};
