/** 本文件由 scripts/sync-ux-kernel.mjs 从 packages/ui/src/components/file-type 单源同步生成，请勿手工修改。 */
/**
 * FileType 的家族字形 SVG 路径数据（跨端共享，纯数据）。
 *
 * 每个字形都绘制在 24 单位页面网格中的同一区域（x 7–17，y 10–20），
 * 位于折角下方且视觉重量一致，展示时缩放为 75%
 * （20px 以下的尺寸恢复全尺寸，每一像素都很珍贵）。
 * 笔画使用 non-scaling-stroke，在任何尺寸下保持清晰的 1px。
 */

/** 家族字形：标签为形状标签与属性对象的数组 */
export type FileTypeGlyphShape = [tag: "path" | "rect" | "circle", attrs: Record<string, string>];

export const FILE_TYPE_GLYPHS_DATA: Record<string, FileTypeGlyphShape[]> = {
  document: [["path", { d: "M8 12h8M8 15h5.5M8 18h7" }]],
  spreadsheet: [
    ["rect", { x: "7.5", y: "11", width: "9", height: "8", rx: "1" }],
    ["path", { d: "M7.5 14.5h9M11 11v8" }],
  ],
  presentation: [
    ["rect", { x: "7", y: "11", width: "10", height: "5.5", rx: "1" }],
    ["path", { d: "m9.5 19.5 2.5-3 2.5 3" }],
  ],
  image: [
    ["path", { d: "m7 19.5 3.5-5.5 2.75 3.75 1.25-1.75 2.5 3.5Z" }],
    ["circle", { cx: "14.25", cy: "12", r: "1.25" }],
  ],
  video: [["path", { d: "M9.5 11v8l7-4Z" }]],
  audio: [
    ["path", { d: "M12.5 18v-7l3 1.5" }],
    ["circle", { cx: "10.75", cy: "18", r: "1.75" }],
  ],
  code: [["path", { d: "m10 12-3 3 3 3m4-6 3 3-3 3" }]],
  archive: [
    ["rect", { x: "7", y: "11", width: "10", height: "3", rx: "0.75" }],
    ["path", { d: "M8 14v4.5a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V14M11 16.5h2" }],
  ],
  design: [
    ["circle", { cx: "10.5", cy: "13", r: "2.5" }],
    ["rect", { x: "12", y: "14.5", width: "5", height: "5", rx: "1" }],
  ],
  executable: [
    ["rect", { x: "7.5", y: "10.75", width: "3.5", height: "3.5", rx: "0.75" }],
    ["rect", { x: "13", y: "10.75", width: "3.5", height: "3.5", rx: "0.75" }],
    ["rect", { x: "7.5", y: "16.25", width: "3.5", height: "3.5", rx: "0.75" }],
    ["rect", { x: "13", y: "16.25", width: "3.5", height: "3.5", rx: "0.75" }],
  ],
  font: [["path", { d: "M8.5 12.5V11h7v1.5M12 11v8m-1.5 0h3" }]],
  folder: [
    [
      "path",
      {
        d: "M7 12a1 1 0 0 1 1-1h2.25a1 1 0 0 1 .8.4l.9 1.1H16a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1Z",
      },
    ],
  ],
};
