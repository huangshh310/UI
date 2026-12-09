"use client";

import { Accordion } from "@matt-ui/ui";

export default function AccordionDividedDemo() {
  return (
    <div className="w-full max-w-md">
      <Accordion
        variant="default"
        defaultValue={["pricing"]}
        items={[
          {
            value: "pricing",
            title: "免费版与专业版有哪些核心差异？",
            content:
              "免费版支持公开项目与基础组件分发；专业版提供无限私有工作区、自定义品牌主题同步与团队权限审计。",
          },
          {
            value: "billing",
            title: "按年订阅后可以随时调整席位吗？",
            content: "可以。新增席位按剩余天数折算计费，减少席位将在下一计费周期自动生效。",
          },
          {
            value: "invoice",
            title: "是否支持开具企业增值税专用发票？",
            content: "在工作区「计费与账单」填写抬头与税号后，每次扣款成功都会自动生成电子发票。",
          },
        ]}
      />
    </div>
  );
}
