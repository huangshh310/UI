"use client";

/**
 * RevisionFilmstrip：文档历史版本胶片条展示过往修订缩略图，点选任意版本即可切换大图预览并一键恢复为当前最新版本。
 */
import { UxElement } from "../ux-element/index.js";
import { REVISION_FILMSTRIP_SPEC } from "./revision-filmstrip.data.js";
import type { RevisionFilmstripProps } from "./revision-filmstrip.types.js";

export const RevisionFilmstrip = (props: RevisionFilmstripProps) => (
  <UxElement spec={REVISION_FILMSTRIP_SPEC} {...props} />
);
