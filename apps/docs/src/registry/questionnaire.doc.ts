/**
 * Questionnaire 的文档数据。
 */
import type { ComponentDoc } from "./registry.types";

export const QUESTIONNAIRE_DOC: ComponentDoc = {
  slug: "questionnaire",
  name: "Questionnaire",
  description:
    "数据驱动的一屏一题问卷状态机：单选/多选/文本题型，支持条件分支、write-in 自由填写、跨题校验回退、字母快捷键与受控答案/步骤，零底座原生 radio/checkbox 语义。",
  category: "forms",
  registryName: "questionnaire",
  usage: `import { Questionnaire } from "@/components/ui/questionnaire";

export function Demo() {
  return (
    <Questionnaire
      questions={[
        {
          name: "role",
          title: "你的角色是？",
          type: "single",
          options: [
            { value: "dev", label: "工程师" },
            { value: "design", label: "设计师" },
          ],
        },
        { name: "team", title: "团队名称", type: "text" },
      ]}
      onSubmit={(answers) => console.info(answers)}
    />
  );
}`,
  createdAt: "2026-12-09",
  specimens: [
    {
      slug: "guided-setup",
      name: "工作区创建引导",
      description:
        "单选题型配合选项 hint 补充说明，第二题开启 write-in 自由填写行，输入后自动清空已选选项。",
      file: "questionnaire/guided-setup.tsx",
    },
    {
      slug: "multi-select",
      name: "多选能力清单与计数徽标",
      description:
        "多选题勾选数组作答，answers/onAnswersChange 受控同步到外部状态，实时渲染已选数量徽标。",
      file: "questionnaire/multi-select.tsx",
    },
    {
      slug: "branching",
      name: "条件分支与动态计数",
      description:
        "when 条件为 false 的题目从流程与进度计数中剔除，切换分支时计数与分段进度实时重算。",
      file: "questionnaire/branching.tsx",
      directory: false,
    },
    {
      slug: "validation",
      name: "跨题校验回退",
      description:
        "validate 跨题引用答案表：提交时逐题校验，失败自动回退到出错题目并以内联错误提示原因。",
      file: "questionnaire/validation.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "questions",
      type: "QuestionItem[]",
      defaultValue: "必填",
      description:
        "题目列表：name、title、type（single|multi|text）、options、optional、writeIn、when、validate。",
    },
    {
      name: "answers",
      type: "QuestionnaireAnswers",
      defaultValue: "—",
      description: "受控答案表，单选与文本为 string，多选为 string[]。",
    },
    {
      name: "defaultAnswers",
      type: "QuestionnaireAnswers",
      defaultValue: "{}",
      description: "非受控初始答案表。",
    },
    {
      name: "onAnswersChange",
      type: "(answers: QuestionnaireAnswers) => void",
      defaultValue: "—",
      description: "任一答案变化时携带完整答案表回调。",
    },
    {
      name: "step",
      type: "number",
      defaultValue: "—",
      description: "受控当前题目序号（从 0 开始）。",
    },
    {
      name: "defaultStep",
      type: "number",
      defaultValue: "0",
      description: "非受控初始题目序号（从 0 开始）。",
    },
    {
      name: "onStepChange",
      type: "(step: number) => void",
      defaultValue: "—",
      description: "步骤切换时回调目标序号。",
    },
    {
      name: "onSubmit",
      type: "(answers: QuestionnaireAnswers) => void",
      defaultValue: "—",
      description: "最后一题提交且全部校验通过后触发，随后渲染完成态。",
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: "禁用整个问卷的输入、快捷键与导航操作。",
    },
    {
      name: "readOnly",
      type: "boolean",
      defaultValue: "false",
      description: "只读模式：允许前后翻阅，禁止修改答案与提交。",
    },
    {
      name: "required",
      type: "boolean",
      defaultValue: "true",
      description: "全局必填开关，单题仍可通过 optional 覆盖。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "外部错误提示；提供时以 role=alert 展示并标记 aria-invalid。",
    },
    {
      name: "labels",
      type: "Partial<QuestionnaireLabels>",
      defaultValue: "中文默认文案",
      description:
        "覆盖组件内部全部文案（next、prev、skip、submit、required、stepCounter、writeInPlaceholder、writeInAriaLabel、doneTitle、empty）。",
    },
    {
      name: "children",
      type: "ReactNode | ((answers: QuestionnaireAnswers) => ReactNode)",
      defaultValue: "内置完成态",
      description: "提交完成后的展示内容，支持 render prop 接收最终答案表。",
    },
  ],
  accessibility: [
    "选项使用原生 label 包裹 input[type=radio/checkbox]，行级点击与键盘空格切换全部继承原生语义。",
    "题目以 fieldset/legend 命名分组，屏幕阅读器进入题目时自动朗读题干。",
    "单选组内方向键切换由原生 radio group 提供；A/B/C 字母快捷键快速选择对应序号选项。",
    "校验错误与外部 error 均以 role=alert 即时播报并标记 aria-invalid；disabled 与 readOnly 同步作用于全部输入与按钮。",
    "分段进度条对辅助技术隐藏，计数文本提供当前步与总步数；分支剔除后计数实时更新。",
  ],
};
