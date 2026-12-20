import type { ComponentDoc } from "./registry.types";

export const SIGNATURE_PAD_DOC: ComponentDoc = {
  slug: "signature-pad",
  name: "SignaturePad",
  description:
    "手写签名板：Pointer Events + 指针捕获采集笔画，速度自适应线宽与二次贝塞尔平滑，DPR 适配重绘，支持受控/非受控、撤销/重做、只读与禁用态、表单隐藏字段、SVG/PNG 导出与可覆盖的读屏文案。",
  category: "forms",
  registryName: "signature-pad",
  usage: `import { useState } from "react";
import { SignaturePad } from "@/components/ui/signature-pad";

export function ContractSignature({ onSigned }: { onSigned: (json: string) => void }) {
  const [signature, setSignature] = useState("");
  return (
    <SignaturePad
      className="h-44"
      placeholder="请在框内手写签名"
      value={signature}
      onValueChange={(json) => {
        setSignature(json);
        onSigned(json);
      }}
      labels={{ canvas: "合同签名" }}
    />
  );
}`,
  createdAt: "2026-12-09",
  specimens: [
    {
      slug: "basic",
      name: "基础签名与矢量预览",
      description:
        "速度自适应笔锋书写，受控 JSON 笔画回显字节数，提交后经命令式 ref 导出 SVG 签章预览。",
      file: "signature-pad/basic.tsx",
    },
    {
      slug: "actions",
      name: "撤销/重做/清空操作区",
      description:
        "操作区按钮可用性由 canUndo/canRedo 驱动，键盘 Cmd/Ctrl+Z 撤销、加 Shift 重做同样生效。",
      file: "signature-pad/actions.tsx",
    },
    {
      slug: "form",
      name: "表单隐藏字段提交",
      description:
        "name + format=json 渲染隐藏 input 同步笔画数据，提交时校验非空并回显 FormData 序列化结果。",
      file: "signature-pad/form.tsx",
    },
    {
      slug: "stylus",
      name: "触控笔模式与只读/禁用态",
      description: "stylusOnly 仅响应 pen 输入抑制手指误触，对照只读回显与禁用锁定两种归档场景。",
      file: "signature-pad/stylus.tsx",
    },
  ],
  api: [
    {
      name: "value",
      type: "string",
      defaultValue: "—",
      description: "受控笔画 JSON 字符串，空串表示空白。",
    },
    {
      name: "defaultValue",
      type: "string",
      defaultValue: "—",
      description: "非受控初始笔画 JSON。",
    },
    {
      name: "name",
      type: "string",
      defaultValue: "—",
      description: "表单字段名，提供后渲染隐藏 input 同步笔画数据。",
    },
    {
      name: "format",
      type: '"svg" | "json" | "png" | "jpeg"',
      defaultValue: '"svg"',
      description: "隐藏字段序列化格式。",
    },
    {
      name: "penColor",
      type: "string",
      defaultValue: "前景色",
      description: "笔迹颜色。",
    },
    {
      name: "minWidth",
      type: "number",
      defaultValue: "0.8",
      description: "笔锋最小宽度（快速书写）。",
    },
    {
      name: "maxWidth",
      type: "number",
      defaultValue: "3.2",
      description: "笔锋最大宽度（慢速书写）。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用：变暗且拒绝输入。",
    },
    {
      name: "readOnly",
      type: "boolean",
      defaultValue: "false",
      description: "只读：保留墨色但拒绝输入。",
    },
    {
      name: "stylusOnly",
      type: "boolean",
      defaultValue: "false",
      description: "仅接受触控笔（pen）输入，抑制手指/鼠标书写。",
    },
    {
      name: "actions",
      type: "ReactNode",
      defaultValue: "—",
      description: "右下角操作区（如撤销、清除、完成按钮）。",
    },
    {
      name: "placeholder",
      type: "string",
      defaultValue: "—",
      description: "空白时居中显示的占位提示。",
    },
    {
      name: "aria-label",
      type: "string",
      defaultValue: "labels.canvas",
      description: "画布无障碍名称，优先于 labels.canvas。",
    },
    {
      name: "labels",
      type: "Partial<SignaturePadLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖默认无障碍名称（canvas）与操作说明（description）。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "容器类名，尺寸由使用方控制。",
    },
    {
      name: "ref",
      type: "Ref<SignaturePadRef>",
      defaultValue: "—",
      description: "命令式 API：undo/redo/clear/toDataURL/toSVG 与 canUndo/canRedo/isEmpty。",
    },
    {
      name: "onValueChange",
      type: "(json: string) => void",
      defaultValue: "—",
      description: "笔画结束、撤销/重做/清空时回调最新笔画 JSON。",
    },
    {
      name: "onStrokeEnd",
      type: "() => void",
      defaultValue: "—",
      description: "单次笔画结束时回调。",
    },
  ],
  accessibility: [
    '画布包装为 role="application" 的可聚焦部件，以 aria-label（缺省为 labels.canvas）命名并经 aria-describedby 关联可由 labels.description 覆盖的键盘操作说明。',
    "Cmd/Ctrl+Z 撤销、加 Shift 重做，与操作区按钮行为一致，完整覆盖键盘用户的书写修正路径。",
    "禁用态拒绝输入且降低透明度，只读态保留墨色对比度，二者均不依赖颜色单独传达。",
  ],
};
