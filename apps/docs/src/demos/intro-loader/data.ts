/**
 * IntroLoader 示例数据：问候语与品牌词序列由使用者提供。
 */
import type { IntroGreeting } from "@matt-ui/motion";

/** 多语问候 + 品牌字标 */
export const BRAND_GREETINGS: IntroGreeting[] = [
  { text: "你好", lang: "ZH" },
  { text: "Hello", lang: "EN" },
  { text: "Bonjour", lang: "FR" },
  { text: "matt-ui", lang: "UI" },
];

/** 极简品牌标语 */
export const TAGLINE_GREETINGS: IntroGreeting[] = [
  { text: "Design Tokens" },
  { text: "A11y Primitives" },
  { text: "matt-ui" },
];

/** Spotlight 发布过场 */
export const LAUNCH_GREETINGS: IntroGreeting[] = [
  { text: "Crafted", lang: "01" },
  { text: "Accessible", lang: "02" },
  { text: "matt-ui", lang: "03" },
];
