/** 跨框架自定义元素标签名联合类型。 */
import type { MattUxTagNameA } from "./tags-a.js";
import type { MattUxTagNameB } from "./tags-b.js";

export type MattUxTagName = MattUxTagNameA | MattUxTagNameB;
