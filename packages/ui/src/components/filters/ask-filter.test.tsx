/**
 * AskFilter 行为契约测试：仅从包公开入口验证自然语言解析、歧义消解、多义项切换、编辑标脏与清空。
 */
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { createRef } from "react";
import { afterEach, describe, expect, it } from "vitest";
import {
  AskFilter,
  type AskFilterClause,
  type AskFilterHandle,
  type AskFilterItem,
} from "../../index.js";

afterEach(cleanup);

const parseQueryToClauses = (text: string): AskFilterClause[] => {
  const lower = text.toLowerCase();
  const clauses: AskFilterClause[] = [];
  if (lower.includes("慢")) {
    clauses.push({
      id: "latency",
      phrase: "慢",
      field: "延迟",
      question: "多慢才算慢？",
      unsureLabel: "慢？",
      readings: [
        {
          id: "gt-1000",
          label: "大于 1s",
          filter: { id: "latency:gt-1000", field: "latency", value: "大于 1s", raw: 1000 },
        },
        {
          id: "gt-500",
          label: "大于 500ms",
          filter: { id: "latency:gt-500", field: "latency", value: "大于 500ms", raw: 500 },
        },
        {
          id: "p95",
          label: "最慢 5%",
          detail: "超过 484ms",
          filter: { id: "latency:p95", field: "latency", value: "最慢 5%", raw: 484 },
        },
      ],
    });
  }
  if (lower.includes("结账")) {
    clauses.push({
      id: "service",
      phrase: "结账",
      field: "服务",
      selectedIndex: 0,
      readings: [
        {
          id: "checkout",
          label: "结账服务",
          filter: { id: "service:checkout", field: "service", value: "结账服务" },
        },
      ],
    });
  }
  if (lower.includes("错误")) {
    clauses.push({
      id: "status",
      phrase: "错误",
      field: "状态码",
      selectedIndex: 0,
      readings: [
        {
          id: "5xx",
          label: "5xx 服务端",
          filter: { id: "status:5xx", field: "status", value: "5xx 服务端" },
        },
        {
          id: "4xx-5xx",
          label: "全部 4xx/5xx",
          filter: { id: "status:4xx-5xx", field: "status", value: "全部 4xx/5xx" },
        },
      ],
    });
  }
  return clauses;
};

const COUNT_BY_ID: Record<string, number> = {
  "latency:gt-1000": 24,
  "latency:gt-500": 50,
  "latency:p95": 62,
  "status:4xx-5xx": 88,
  "status:5xx": 31,
};

const countByFilters = (filters: AskFilterItem[]) => {
  for (const item of filters) {
    const matched = COUNT_BY_ID[item.id];
    if (matched !== undefined) return matched;
  }
  return filters.length > 0 ? 120 : 2480;
};

describe("AskFilter", () => {
  it("提交自然语言查询后生成筛选胶囊、展示歧义范围计数，并可通过歧义栏选项完成消解", async () => {
    const user = userEvent.setup();
    const emitted: AskFilterItem[][] = [];

    render(
      <AskFilter
        label="请求日志 · checkout-api"
        total={2480}
        unit="条请求"
        suggestions={["结账慢请求", "结账错误请求"]}
        read={(text) => parseQueryToClauses(text)}
        count={countByFilters}
        onFilters={(next) => emitted.push(next)}
      />,
    );

    expect(screen.getByText("2,480 条请求")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "结账慢请求" }));

    expect(await screen.findByRole("group", { name: "多慢才算慢？" })).toBeTruthy();
    expect(screen.getByText(/24 – 62/)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /大于 500ms/ }));

    await waitFor(() => {
      expect(screen.queryByRole("group", { name: "多慢才算慢？" })).toBeNull();
    });
    expect(screen.getByRole("button", { name: /延迟.*大于 500ms/ })).toBeTruthy();
    expect(emitted.at(-1)).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: "latency", value: "大于 500ms" }),
        expect.objectContaining({ field: "service", value: "结账服务" }),
      ]),
    );
  });

  it("支持点击多义项胶囊在弹层切换语义，且支持编辑标脏与一键清空", async () => {
    const user = userEvent.setup();
    const handleRef = createRef<AskFilterHandle>();

    render(
      <AskFilter
        label="请求日志"
        total={2480}
        unit="条请求"
        read={(text) => parseQueryToClauses(text)}
        count={countByFilters}
        handleRef={handleRef}
      />,
    );

    const input = screen.getByRole("textbox") as HTMLInputElement;
    await user.type(input, "结账错误{enter}");

    const statusChip = await screen.findByRole("button", { name: /状态码.*5xx 服务端/ });
    await user.click(statusChip);

    expect(await screen.findByRole("menu")).toBeTruthy();

    await user.click(screen.getByRole("menuitemradio", { name: /全部 4xx\/5xx/ }));
    await waitFor(() => {
      expect(screen.queryByRole("menu")).toBeNull();
    });
    expect(screen.getByRole("button", { name: /状态码.*全部 4xx\/5xx/ })).toBeTruthy();

    await user.click(input);
    await user.keyboard("{Backspace}");
    expect(screen.getByText("按 Enter 重新解析")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "清空" }));
    expect(input.value).toBe("");
    expect(screen.getByText("2,480 条请求")).toBeTruthy();
  });

  it("支持通过 data 属性注入、数字键消解歧义以及禁用与错误状态展示", async () => {
    const user = userEvent.setup();
    const emitted: AskFilterItem[][] = [];

    const { rerender } = render(
      <AskFilter
        data={{
          label: "检索指标",
          total: 500,
          unit: "条日志",
          read: (text) => parseQueryToClauses(text),
          count: countByFilters,
        }}
        defaultQuery="慢请求"
        defaultClauses={parseQueryToClauses("慢请求")}
        onFilters={(next) => emitted.push(next)}
      />,
    );

    expect(screen.getByRole("group", { name: "多慢才算慢？" })).toBeTruthy();
    await user.keyboard("1");

    await waitFor(() => {
      expect(screen.queryByRole("group", { name: "多慢才算慢？" })).toBeNull();
    });
    expect(emitted.at(-1)).toEqual([
      expect.objectContaining({ field: "latency", value: "大于 1s" }),
    ]);

    rerender(
      <AskFilter
        data={{
          label: "检索指标",
          total: 500,
          read: (text) => parseQueryToClauses(text),
          count: countByFilters,
        }}
        disabled
        error="语义解析服务不可用"
      />,
    );

    expect(screen.getByRole("alert").textContent).toBe("语义解析服务不可用");
    expect((screen.getByRole("textbox") as HTMLInputElement).disabled).toBe(true);
  });
});
