/** PromptLibrary 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { PromptLibrary, type PromptTemplate } from "../../index.js";

afterEach(cleanup);

const TEMPLATES: PromptTemplate[] = [
  {
    id: "summary",
    title: "会议纪要整理",
    category: "笔记",
    tone: "blue",
    body: "为 {audience} 总结会议，字数不超过 {length}。",
    variables: {
      audience: { description: "目标读者" },
      length: { description: "字数限制", default: "200 字" },
    },
  },
  {
    id: "release",
    title: "发布日志撰写",
    category: "产品",
    tone: "violet",
    body: "为 {product} 撰写更新日志。",
  },
];

describe("PromptLibrary", () => {
  it("支持搜索过滤、行内填写变量、实时组装预览并在全填后启用使用按钮", async () => {
    const user = userEvent.setup();
    const used: string[] = [];

    render(<PromptLibrary templates={TEMPLATES} onUse={(prompt) => used.push(prompt)} />);

    const card = screen.getByRole("article", { name: "提示词模板库" });
    const useBtn = within(card).getByRole("button", { name: /使用提示词/ });
    expect((useBtn as HTMLButtonElement).disabled).toBe(true);

    const audienceInput = within(card).getByLabelText("目标读者");
    await user.type(audienceInput, "研发团队");
    expect((useBtn as HTMLButtonElement).disabled).toBe(false);

    await user.click(useBtn);
    expect(used).toEqual(["为 研发团队 总结会议，字数不超过 200 字。"]);

    const search = within(card).getByLabelText("搜索提示词模板");
    await user.type(search, "发布");
    expect(within(card).queryByRole("button", { name: /会议纪要整理/ })).toBeNull();
    expect(within(card).getByRole("button", { name: /发布日志撰写/ })).toBeTruthy();
  });
});
