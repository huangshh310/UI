"use client";

/**
 * RegexTester：正则表达式测试工具随输入实时在下方文本中高亮匹配片段、统计命中总数并及时标示语法错误。
 */
import { UxElement } from "../ux-element/index.js";
import { REGEX_TESTER_SPEC } from "./regex-tester.data.js";
import type { RegexTesterProps } from "./regex-tester.types.js";

export const RegexTester = (props: RegexTesterProps) => (
  <UxElement spec={REGEX_TESTER_SPEC} {...props} />
);
