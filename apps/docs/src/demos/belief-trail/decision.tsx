import { BeliefTrail, type BeliefSource } from "@matt-ui/ui";
import { BookOpen, FileCheck2, Keyboard } from "lucide-react";

const checks: BeliefSource[] = [
  {
    id: "wcag",
    title: "WCAG 2.2 焦点可见性",
    domain: "W3C",
    href: "https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html",
    icon: <BookOpen />,
    belief: 63,
    note: "交互元素需要提供可见的键盘焦点。",
  },
  {
    id: "review",
    title: "键盘巡检记录",
    domain: "测试报告",
    icon: <Keyboard />,
    belief: 31,
    note: "表格最后一列的焦点环被裁剪。",
  },
  {
    id: "fix",
    title: "修复后回归结果",
    icon: <FileCheck2 />,
    belief: 93,
    note: "窄屏和双主题下均能看到完整焦点环。",
  },
];
export function BeliefTrailDecision() {
  return (
    <BeliefTrail
      className="mx-auto max-w-[620px]"
      title="发布评估"
      question="键盘焦点检查通过了吗？"
      labels={{ no: "暂缓", yes: "通过" }}
      agent={{ id: "qa", name: "测试助手", color: "var(--ui-success)" }}
      prior={40}
      sources={checks}
    />
  );
}
