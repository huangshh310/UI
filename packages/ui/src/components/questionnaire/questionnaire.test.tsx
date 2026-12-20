/**
 * Questionnaire 的行为规约：单题推进、必填拦截、跳过、多选、write-in、
 * 条件分支与计数、跨题校验回退、提交数据、受控答案。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Questionnaire } from "../../index.js";
import type { QuestionItem, QuestionnaireAnswers } from "../../index.js";

afterEach(cleanup);

const BASIC_QUESTIONS: QuestionItem[] = [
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
  { name: "note", title: "备注", type: "text", optional: true },
];

function renderBasic(props?: Partial<Parameters<typeof Questionnaire>[0]>) {
  return render(<Questionnaire questions={BASIC_QUESTIONS} {...props} />);
}

describe("Questionnaire", () => {
  it("默认停在第一题，显示分段进度与计数，选择选项后可推进", async () => {
    const user = userEvent.setup();
    renderBasic();

    expect(screen.getByText("你的角色是？")).toBeTruthy();
    expect(screen.getByText(/第 1 步，共 3 步/)).toBeTruthy();
    expect(screen.queryByText("团队名称")).toBeNull();

    await user.click(screen.getByRole("radio", { name: /工程师/ }));
    await user.click(screen.getByRole("button", { name: "下一步" }));
    expect(screen.getByText("团队名称")).toBeTruthy();
    expect(screen.getByText(/第 2 步，共 3 步/)).toBeTruthy();
  });

  it("必填题未作答时下一步被拦截并提示", async () => {
    const user = userEvent.setup();
    renderBasic();

    await user.click(screen.getByRole("button", { name: "下一步" }));
    expect(screen.getByText("你的角色是？")).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toContain("必填");
  });

  it("optional 题显示跳过按钮，跳过后不写答案", async () => {
    const user = userEvent.setup();
    const onAnswersChange = vi.fn<(answers: QuestionnaireAnswers) => void>();
    render(
      <Questionnaire
        questions={BASIC_QUESTIONS}
        defaultAnswers={{ role: "dev", team: "核心组" }}
        initialStep={2}
        onAnswersChange={onAnswersChange}
      />,
    );

    const skip = screen.getByRole("button", { name: "跳过" });
    expect(skip).toBeTruthy();
    await user.click(skip);
    expect(screen.queryByRole("button", { name: "跳过" })).toBeNull();
    expect(onAnswersChange).not.toHaveBeenCalled();
  });

  it("必填题不渲染跳过按钮", () => {
    renderBasic();
    expect(screen.queryByRole("button", { name: "跳过" })).toBeNull();
  });

  it("多选题可勾选多个选项并以数组作答", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn<(answers: QuestionnaireAnswers) => void>();
    render(
      <Questionnaire
        questions={[
          {
            name: "features",
            title: "需要哪些能力？",
            type: "multi",
            options: [
              { value: "ci", label: "持续集成" },
              { value: "deploy", label: "自动部署" },
              { value: "monitor", label: "监控告警" },
            ],
          },
        ]}
        onSubmit={onSubmit}
      />,
    );

    await user.click(screen.getByRole("checkbox", { name: /持续集成/ }));
    await user.click(screen.getByRole("checkbox", { name: /监控告警/ }));
    await user.click(screen.getByRole("button", { name: "提交" }));
    expect(onSubmit).toHaveBeenCalledWith({ features: ["ci", "monitor"] });
  });

  it("write-in 输入清空已选 radio 并以输入值作答", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn<(answers: QuestionnaireAnswers) => void>();
    render(
      <Questionnaire
        questions={[
          {
            name: "size",
            title: "团队规模？",
            type: "single",
            writeIn: true,
            options: [{ value: "small", label: "10 人以内" }],
          },
        ]}
        onSubmit={onSubmit}
      />,
    );

    await user.click(screen.getByRole("radio", { name: /10 人以内/ }));
    const writeIn = screen.getByRole("textbox");
    await user.type(writeIn, "42 人");
    expect((screen.getByRole("radio", { name: /10 人以内/ }) as HTMLInputElement).checked).toBe(
      false,
    );

    await user.click(screen.getByRole("button", { name: "提交" }));
    expect(onSubmit).toHaveBeenCalledWith({ size: "42 人" });
  });

  it("字母快捷键选择选项，Enter 推进", async () => {
    const user = userEvent.setup();
    renderBasic();
    (screen.getByRole("radio", { name: /工程师/ }) as HTMLInputElement).focus();

    await user.keyboard("b");
    expect((screen.getByRole("radio", { name: /设计师/ }) as HTMLInputElement).checked).toBe(true);

    await user.keyboard("{Enter}");
    expect(screen.getByText("团队名称")).toBeTruthy();
  });

  it("条件分支：when 为 false 的题从流程剔除且计数实时变化", async () => {
    const user = userEvent.setup();
    const questions: QuestionItem[] = [
      {
        name: "type",
        title: "项目类型？",
        type: "single",
        options: [
          { value: "web", label: "Web 应用" },
          { value: "cli", label: "命令行工具" },
        ],
      },
      {
        name: "framework",
        title: "前端框架？",
        type: "single",
        when: (answers) => answers.type === "web",
        options: [{ value: "react", label: "React" }],
      },
      { name: "done", title: "收尾", type: "text", optional: true },
    ];
    render(<Questionnaire questions={questions} />);

    expect(screen.getByText(/第 1 步，共 2 步/)).toBeTruthy();

    await user.click(screen.getByRole("radio", { name: /Web 应用/ }));
    expect(screen.getByText(/第 1 步，共 3 步/)).toBeTruthy();

    await user.click(screen.getByRole("radio", { name: /命令行工具/ }));
    expect(screen.getByText(/第 1 步，共 2 步/)).toBeTruthy();

    await user.click(screen.getByRole("radio", { name: /Web 应用/ }));
    await user.click(screen.getByRole("button", { name: "下一步" }));
    expect(screen.getByText("前端框架？")).toBeTruthy();
  });

  it("跨题校验失败时回退到出错题并显示错误", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn<(answers: QuestionnaireAnswers) => void>();
    const questions: QuestionItem[] = [
      { name: "min", title: "最小值", type: "text" },
      {
        name: "max",
        title: "最大值",
        type: "text",
        validate: (answer, answers) =>
          Number(answer) <= Number(answers.min) ? "最大值必须大于最小值" : null,
      },
    ];
    render(<Questionnaire questions={questions} onSubmit={onSubmit} />);

    await user.type(screen.getByRole("textbox"), "10");
    await user.click(screen.getByRole("button", { name: "下一步" }));
    await user.type(screen.getByRole("textbox"), "5");
    await user.click(screen.getByRole("button", { name: "提交" }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText("最大值")).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toBe("最大值必须大于最小值");
  });

  it("最后一题提交全部通过后触发 onSubmit 并渲染完成态", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn<(answers: QuestionnaireAnswers) => void>();
    render(
      <Questionnaire
        questions={[{ name: "name", title: "名称", type: "text" }]}
        onSubmit={onSubmit}
      />,
    );

    await user.type(screen.getByRole("textbox"), "控制台");
    await user.click(screen.getByRole("button", { name: "提交" }));

    expect(onSubmit).toHaveBeenCalledWith({ name: "控制台" });
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.getByText(/已完成/)).toBeTruthy();
  });

  it("完成态支持 children render prop", async () => {
    const user = userEvent.setup();
    render(
      <Questionnaire questions={[{ name: "name", title: "名称", type: "text", optional: true }]}>
        {(answers) => <p>欢迎你，{String(answers.name ?? "访客")}</p>}
      </Questionnaire>,
    );

    await user.click(screen.getByRole("button", { name: "提交" }));
    expect(screen.getByText("欢迎你，访客")).toBeTruthy();
  });

  it("受控 answers：变化回调携带完整答案表且受控值优先", async () => {
    const user = userEvent.setup();
    const onAnswersChange = vi.fn<(answers: QuestionnaireAnswers) => void>();
    render(
      <Questionnaire
        questions={BASIC_QUESTIONS}
        answers={{ role: "design" }}
        onAnswersChange={onAnswersChange}
      />,
    );

    expect((screen.getByRole("radio", { name: /设计师/ }) as HTMLInputElement).checked).toBe(true);
    await user.click(screen.getByRole("radio", { name: /工程师/ }));
    expect(onAnswersChange).toHaveBeenCalledWith({ role: "dev" });
    expect((screen.getByRole("radio", { name: /设计师/ }) as HTMLInputElement).checked).toBe(true);
  });

  it("上一步返回上一题且不清除已作答内容", async () => {
    const user = userEvent.setup();
    renderBasic();

    await user.click(screen.getByRole("radio", { name: /工程师/ }));
    await user.click(screen.getByRole("button", { name: "下一步" }));
    await user.click(screen.getByRole("button", { name: "上一步" }));

    expect(screen.getByText("你的角色是？")).toBeTruthy();
    expect((screen.getByRole("radio", { name: /工程师/ }) as HTMLInputElement).checked).toBe(true);
  });

  it("首题的上一步按钮禁用，字段集语义用 legend 命名", () => {
    renderBasic();
    expect((screen.getByRole("button", { name: "上一步" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
    const group = screen.getByRole("group", { name: "你的角色是？" });
    expect(group.tagName).toBe("FIELDSET");
  });

  it("支持 disabled、readOnly、required=false 与外部 error", async () => {
    const user = userEvent.setup();
    const onAnswersChange = vi.fn<(answers: QuestionnaireAnswers) => void>();
    const onSubmit = vi.fn<(answers: QuestionnaireAnswers) => void>();
    render(
      <Questionnaire
        questions={BASIC_QUESTIONS}
        disabled
        error="提交服务不可用"
        onAnswersChange={onAnswersChange}
        onSubmit={onSubmit}
        data-testid="q-root"
      />,
    );
    const root = screen.getByTestId("q-root");
    expect(root.getAttribute("data-disabled")).toBe("true");
    expect(root.getAttribute("data-invalid")).toBe("true");
    expect(root.hasAttribute("answers")).toBe(false);
    expect(screen.getByRole("alert").textContent).toContain("提交服务不可用");
    expect(screen.getByRole("group").getAttribute("aria-invalid")).toBe("true");
    expect((screen.getByRole("button", { name: "下一步" }) as HTMLButtonElement).disabled).toBe(
      true,
    );

    cleanup();
    render(
      <Questionnaire
        questions={BASIC_QUESTIONS}
        defaultAnswers={{ role: "dev" }}
        readOnly
        onAnswersChange={onAnswersChange}
      />,
    );
    await user.click(screen.getByRole("radio", { name: /设计师/ }));
    expect(onAnswersChange).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "下一步" }));
    expect(screen.getByText("团队名称")).toBeTruthy();

    cleanup();
    render(
      <Questionnaire
        questions={[{ name: "team", title: "团队名称", type: "text" }]}
        required={false}
        onSubmit={onSubmit}
      />,
    );
    await user.click(screen.getByRole("button", { name: "提交" }));
    expect(onSubmit).toHaveBeenCalledWith({});
  });

  it("支持受控 step、labels 覆盖与空题单空态", async () => {
    const user = userEvent.setup();
    const onStepChange = vi.fn<(step: number) => void>();
    const { rerender } = render(
      <Questionnaire
        questions={BASIC_QUESTIONS}
        defaultAnswers={{ role: "dev" }}
        step={0}
        onStepChange={onStepChange}
        labels={{ next: "Continue", prev: "Back", stepCounter: (cur, total) => `${cur}/${total}` }}
      />,
    );
    expect(screen.getByText("1/3")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(onStepChange).toHaveBeenCalledWith(1);
    expect(screen.getByText("你的角色是？")).toBeTruthy();

    rerender(<Questionnaire questions={[]} labels={{ empty: "暂无问卷题目" }} />);
    expect(screen.getByText("暂无问卷题目")).toBeTruthy();
  });
});
