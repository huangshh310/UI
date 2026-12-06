"use client";

/**
 * LinkShortener：长链接折叠压缩工具，生成短链后自动插入下方近期记录列表，每行附带七日点击量迷你柱图。
 */
import { UxElement } from "../ux-element/index.js";
import { LINK_SHORTENER_SPEC } from "./link-shortener.data.js";
import type { LinkShortenerProps } from "./link-shortener.types.js";

export const LinkShortener = (props: LinkShortenerProps) => (
  <UxElement spec={LINK_SHORTENER_SPEC} {...props} />
);
