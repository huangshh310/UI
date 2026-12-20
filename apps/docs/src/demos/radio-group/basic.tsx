"use client";

/**
 * 示例：RadioGroup 的单选值、描述与徽标。
 */
import { RadioGroup } from "@matt-ui/ui";

const RadioGroupBasic = () => (
  <RadioGroup
    aria-label="计费方案"
    defaultValue="pro"
    variant="card"
    options={[
      { value: "free", label: "免费版", description: "适合个人项目" },
      { value: "pro", label: "专业版", description: "团队协作与优先支持", badge: "推荐" },
      { value: "enterprise", label: "企业版", description: "审计、SSO 与专属支持" },
    ]}
    className="max-w-md"
  />
);

export default RadioGroupBasic;
