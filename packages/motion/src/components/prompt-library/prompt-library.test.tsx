/** PromptLibrary 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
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

interface CmsPromptCatalog {
  items: { key: string; name: string; tag: string; content: string }[];
}

describe("PromptLibrary", () => {
  it("支持搜索过滤、行内填写变量、实时组装预览并在全填后触发使用与复制回调", async () => {
    const user = userEvent.setup();
    const onUse =
      vi.fn<(prompt: string, template: PromptTemplate, values: Record<string, string>) => void>();
    const onCopy = vi.fn<(prompt: string) => void>();

    render(<PromptLibrary title="提示词模板库" data={TEMPLATES} onUse={onUse} onCopy={onCopy} />);

    const card = screen.getByRole("article", { name: "提示词模板库" });
    const useBtn = within(card).getByRole("button", { name: /使用提示词/ });
    expect((useBtn as HTMLButtonElement).disabled).toBe(true);

    const audienceInput = within(card).getByLabelText("目标读者");
    await user.type(audienceInput, "研发团队");
    expect((useBtn as HTMLButtonElement).disabled).toBe(false);

    await user.click(useBtn);
    expect(onUse).toHaveBeenCalledTimes(1);
    expect(onUse.mock.calls[0]?.[0]).toBe("为 研发团队 总结会议，字数不超过 200 字。");
    expect(onUse.mock.calls[0]?.[1].id).toBe("summary");

    await user.click(within(card).getByRole("button", { name: /复制/ }));
    expect(onCopy).toHaveBeenCalledWith("为 研发团队 总结会议，字数不超过 200 字。");

    const search = within(card).getByLabelText("搜索提示词模板");
    await user.type(search, "发布");
    expect(within(card).queryByRole("button", { name: /会议纪要整理/ })).toBeNull();
    expect(within(card).getByRole("button", { name: /发布日志撰写/ })).toBeTruthy();
  });

  it("未提供 onUse 或 onCopy 时不渲染对应动作按钮", () => {
    render(<PromptLibrary title="只读模板库" data={TEMPLATES} />);
    const card = screen.getByRole("article", { name: "只读模板库" });
    expect(within(card).queryByRole("button", { name: /使用提示词/ })).toBeNull();
    expect(within(card).queryByRole("button", { name: /复制/ })).toBeNull();
  });

  it("通过 adapter 转换自有模板接口数据并支持 labels 与 formatValue 覆盖", () => {
    const catalog: CmsPromptCatalog = {
      items: [
        { key: "p1", name: "SQL Audit", tag: "Data", content: "Inspect {table} for index gaps." },
      ],
    };
    render(
      <PromptLibrary
        title="Prompts"
        data={catalog}
        adapter={(src: CmsPromptCatalog) =>
          src.items.map((item) => ({
            id: item.key,
            title: item.name,
            category: item.tag,
            body: item.content,
          }))
        }
        formatValue={(n) => `${n} tok`}
        labels={{
          preview: "Preview",
          tokenEstimate: (tokens) => `~${tokens}`,
          useAction: "Insert",
        }}
        onUse={() => {}}
      />,
    );
    const card = screen.getByRole("article", { name: "Prompts" });
    expect(within(card).getByText("Preview")).toBeTruthy();
    expect(within(card).getByRole("button", { name: /Insert/ })).toBeTruthy();
    expect(within(card).getByText(/~\d+ tok/)).toBeTruthy();
  });

  it("支持受控选中模板与受控搜索词", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(id: string) => void>();
    const onQueryChange = vi.fn<(q: string) => void>();

    render(
      <PromptLibrary
        title="受控模板库"
        data={TEMPLATES}
        value="summary"
        onValueChange={onValueChange}
        query=""
        onQueryChange={onQueryChange}
      />,
    );

    const card = screen.getByRole("article", { name: "受控模板库" });
    await user.click(within(card).getByRole("button", { name: /发布日志撰写/ }));
    expect(onValueChange).toHaveBeenCalledWith("release");
    expect(
      within(card)
        .getByRole("button", { name: /会议纪要整理/ })
        .getAttribute("aria-pressed"),
    ).toBe("true");

    await user.type(within(card).getByLabelText("搜索提示词模板"), "A");
    expect(onQueryChange).toHaveBeenCalledWith("A");
  });

  it("支持空态、加载态与错误态及 onRetry，标题保持可见", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(
      <PromptLibrary title="团队提示词" labels={{ empty: "暂无已发布模板" }} />,
    );
    const card = screen.getByRole("article", { name: "团队提示词" });
    expect(within(card).getByText("暂无已发布模板")).toBeTruthy();

    rerender(<PromptLibrary title="团队提示词" status="loading" />);
    expect(card.getAttribute("aria-busy")).toBe("true");

    rerender(
      <PromptLibrary title="团队提示词" status="error" error="模板库拉取失败" onRetry={onRetry} />,
    );
    expect(within(card).getByRole("alert").textContent).toContain("模板库拉取失败");
    await user.click(within(card).getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
