"use client";

/**
 * ApiPlayground：接口文档交互调试区，支持切换多种语言代码并发送请求，逐行高亮输出 JSON 响应。
 */
import { UxElement } from "../ux-element/index.js";
import { API_PLAYGROUND_SPEC } from "./api-playground.data.js";
import type { ApiPlaygroundProps } from "./api-playground.types.js";

export const ApiPlayground = (props: ApiPlaygroundProps) => (
  <UxElement spec={API_PLAYGROUND_SPEC} {...props} />
);
