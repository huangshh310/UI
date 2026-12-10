import SignaturePadActionsDemo from "@/demos/signature-pad/actions";
import SignaturePadBasicDemo from "@/demos/signature-pad/basic";
import SignaturePadFormDemo from "@/demos/signature-pad/form";
import SignaturePadStylusDemo from "@/demos/signature-pad/stylus";
import type { ComponentDoc } from "./registry.types";

export const SIGNATURE_PAD_DOC: ComponentDoc = {
  slug: "signature-pad",
  name: "SignaturePad",
  description:
    "手写签名板：Pointer Events + 指针捕获采集笔画，速度自适应线宽与二次贝塞尔平滑，DPR 适配重绘，支持撤销/重做、表单隐藏字段与 SVG/PNG 导出。",
  category: "forms",
  registryName: "signature-pad",
  dependencies: ["class-variance-authority", "lucide-react"],
  usage: `import { SignaturePad } from "@/components/ui/signature-pad";

export function Demo() {
  return (
    <SignaturePad
      className="h-44"
      placeholder="请在框内手写签名"
      defaultValue=""
      onValueChange={(json) => console.log(json)}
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
      Demo: SignaturePadBasicDemo,
    },
    {
      slug: "actions",
      name: "撤销/重做/清空操作区",
      description:
        "操作区按钮可用性由 canUndo/canRedo 驱动，键盘 Cmd/Ctrl+Z 撤销、加 Shift 重做同样生效。",
      file: "signature-pad/actions.tsx",
      Demo: SignaturePadActionsDemo,
    },
    {
      slug: "form",
      name: "表单隐藏字段提交",
      description:
        "name + format=json 渲染隐藏 input 同步笔画数据，提交时校验非空并回显 FormData 序列化结果。",
      file: "signature-pad/form.tsx",
      Demo: SignaturePadFormDemo,
    },
    {
      slug: "stylus",
      name: "触控笔模式与只读/禁用态",
      description: "stylusOnly 仅响应 pen 输入抑制手指误触，对照只读回显与禁用锁定两种归档场景。",
      file: "signature-pad/stylus.tsx",
      Demo: SignaturePadStylusDemo,
    },
  ],
  api: [
    {
      name: "value / defaultValue",
      type: "string",
      defaultValue: "-",
      description: "受控/非受控笔画 JSON 字符串，空串表示空白",
    },
    {
      name: "onValueChange",
      type: "(json: string) => void",
      defaultValue: "-",
      description: "笔画结束、撤销/重做/清空时回调",
    },
    {
      name: "name / format",
      type: 'string / "svg" | "json" | "png" | "jpeg"',
      defaultValue: '- / "svg"',
      description: "表单字段名与隐藏字段序列化格式",
    },
    {
      name: "penColor / minWidth / maxWidth",
      type: "string / number / number",
      defaultValue: "前景色 / 0.8 / 3.2",
      description: "笔迹颜色与速度自适应笔锋宽度区间",
    },
    {
      name: "disabled / readOnly",
      type: "boolean",
      defaultValue: "false",
      description: "禁用变暗拒绝输入；只读正常墨色但拒绝输入",
    },
    {
      name: "stylusOnly",
      type: "boolean",
      defaultValue: "false",
      description: "仅接受触控笔（pen）输入，抑制手指/鼠标书写",
    },
    {
      name: "actions / placeholder",
      type: "ReactNode / string",
      defaultValue: "-",
      description: "右下角操作区与空白占位提示",
    },
    {
      name: "ref",
      type: "Ref<SignaturePadRef>",
      defaultValue: "-",
      description: "命令式 API：undo/redo/clear/toDataURL/toSVG 与 canUndo/canRedo/isEmpty",
    },
  ],
  accessibility: [
    '画布包装为 role="application" 的可聚焦部件，aria-label 命名并配合隐藏描述说明键盘操作方式。',
    "Cmd/Ctrl+Z 撤销、加 Shift 重做，与操作区按钮行为一致，完整覆盖键盘用户的书写修正路径。",
    "禁用态拒绝输入且降低透明度，只读态保留墨色对比度，二者均不依赖颜色单独传达。",
  ],
};
