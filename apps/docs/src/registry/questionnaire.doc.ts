/**
 * Questionnaire 的文档数据。
 */
import QuestionnaireBranchingDemo from "@/demos/questionnaire/branching";
import QuestionnaireGuidedSetupDemo from "@/demos/questionnaire/guided-setup";
import QuestionnaireMultiSelectDemo from "@/demos/questionnaire/multi-select";
import QuestionnaireValidationDemo from "@/demos/questionnaire/validation";
import type { ComponentDoc } from "./registry.types";

export const QUESTIONNAIRE_DOC: ComponentDoc = {
  slug: "questionnaire",
  name: "Questionnaire",
  description:
    "数据驱动的一屏一题问卷状态机：单选/多选/文本题型，支持条件分支、write-in 自由填写、跨题校验回退、字母快捷键与受控答案，零底座原生 radio/checkbox 语义。",
  category: "forms",
  registryName: "questionnaire",
  dependencies: ["class-variance-authority", "lucide-react"],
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
      Demo: QuestionnaireGuidedSetupDemo,
    },
    {
      slug: "multi-select",
      name: "多选能力清单与计数徽标",
      description:
        "多选题勾选数组作答，answers/onAnswersChange 受控同步到外部状态，实时渲染已选数量徽标。",
      file: "questionnaire/multi-select.tsx",
      Demo: QuestionnaireMultiSelectDemo,
    },
    {
      slug: "branching",
      name: "条件分支与动态计数",
      description:
        "when 条件为 false 的题目从流程与进度计数中剔除，切换分支时计数与分段进度实时重算。",
      file: "questionnaire/branching.tsx",
      Demo: QuestionnaireBranchingDemo,
      directory: false,
    },
    {
      slug: "validation",
      name: "跨题校验回退",
      description:
        "validate 跨题引用答案表：提交时逐题校验，失败自动回退到出错题目并以内联错误提示原因。",
      file: "questionnaire/validation.tsx",
      Demo: QuestionnaireValidationDemo,
      directory: false,
    },
  ],
  api: [
    {
      name: "questions",
      type: "QuestionItem[]",
      defaultValue: "必填",
      description:
        "题目列表：name/title/type(single|multi|text)/options/optional/writeIn/when/validate",
    },
    {
      name: "answers / defaultAnswers",
      type: "QuestionnaireAnswers",
      defaultValue: "— / {}",
      description: "受控/非受控答案表，单选与文本为 string，多选为 string[]",
    },
    {
      name: "onAnswersChange",
      type: "(answers: QuestionnaireAnswers) => void",
      defaultValue: "—",
      description: "任一答案变化时携带完整答案表回调",
    },
    {
      name: "onSubmit",
      type: "(answers: QuestionnaireAnswers) => void",
      defaultValue: "—",
      description: "最后一题提交且全部校验通过后触发，随后渲染完成态",
    },
    {
      name: "when（题目级）",
      type: "(answers) => boolean",
      defaultValue: "—",
      description: "条件分支：返回 false 时本题从流程与计数中剔除",
    },
    {
      name: "validate（题目级）",
      type: "(answer, answers) => string | null",
      defaultValue: "—",
      description: "跨题校验：返回错误文案视为失败，提交时回退到首个出错题",
    },
    {
      name: "nextLabel / prevLabel / skipLabel / submitLabel",
      type: "string",
      defaultValue: "下一步 / 上一步 / 跳过 / 提交",
      description: "底部三列导航按钮文案",
    },
  ],
  accessibility: [
    "选项使用原生 label 包裹 input[type=radio/checkbox]，行级点击与键盘空格切换全部继承原生语义。",
    "题目以 fieldset/legend 命名分组，屏幕阅读器进入题目时自动朗读题干。",
    "单选组内方向键切换由原生 radio group 提供；A/B/C 字母快捷键快速选择对应序号选项。",
    "校验错误以 role=alert 即时播报；文本输入内 Enter 不会误推进，其余场景 Enter 等价下一步。",
    "分段进度条对辅助技术隐藏，计数文本提供当前步与总步数；分支剔除后计数实时更新。",
  ],
};
