"use client";

/**
 * SchemaRelationships：数据库表关联图谱展示各表间的主外键连线，点击任意数据表即可仅高亮其关联路径并在下方显示连接键。
 */
import { UxElement } from "../ux-element/index.js";
import { SCHEMA_RELATIONSHIPS_SPEC } from "./schema-relationships.data.js";
import type { SchemaRelationshipsProps } from "./schema-relationships.types.js";

export const SchemaRelationships = (props: SchemaRelationshipsProps) => (
  <UxElement spec={SCHEMA_RELATIONSHIPS_SPEC} {...props} />
);
