import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { AgentGallery, type AgentGalleryData, type GalleryItem } from "../../index.js";

const SAMPLE_ITEMS: readonly GalleryItem[] = [
  {
    id: "triage",
    name: "工单分诊",
    description: "自动识别问题类型与紧急程度，秒级派发至对应值班组。",
    colors: ["#2563eb", "#38bdf8"],
    trigger: "新客服工单入池",
    guardrail: "涉及计费争议时强制升级人工复核",
    owner: "陈墨",
    steps: ["识别客户等级与 SLA 剩余时间", "匹配历史同类工单并附带排查建议"],
  },
  {
    id: "leads",
    name: "线索补全",
    description: "聚合公开工商与官网动态，补全客户画像与跟进优先级。",
    colors: ["#059669", "#34d399"],
    trigger: "销售线索首次入库",
    guardrail: "禁止采集未经授权的个人联系方式",
    owner: "周晴",
    steps: ["校验企业域名与行业分类", "生成首次外呼开场摘要"],
  },
  {
    id: "notes",
    name: "会议纪要",
    description: "自动提炼决议、行动项与截止日期，并同步至项目看板。",
    colors: ["#4f46e5", "#818cf8"],
    trigger: "线上评审会议结束",
    guardrail: "行动项未指明负责人时标记待确认",
    owner: "顾言",
    steps: ["按议题拆解核心结论", "为每条待办关联责任人与排期"],
  },
  {
    id: "churn",
    name: "流失预警",
    description: "持续监测活跃度骤降与工单激增信号，提前触发挽留方案。",
    colors: ["#ea580c", "#fbbf24"],
    trigger: "重点客户周活跃度下降超 30%",
    guardrail: "发送客户触达邮件前须由客户成功经理确认",
    owner: "林致远",
    steps: ["汇总近 14 天产品使用波动", "起草定向回访清单与续约建议"],
  },
  {
    id: "onboarding",
    name: "新客引导",
    description: "根据订阅套餐定制首周配置路径，自动跟进未完成里程碑。",
    colors: ["#0d9488", "#22d3ee"],
    trigger: "企业工作区完成首笔签约",
    guardrail: "连续两日未操作才触发温和提醒",
    owner: "许诺",
    steps: ["生成分角色权限初始化清单", "推送集成接入校验报告"],
  },
  {
    id: "review",
    name: "内容审校",
    description: "统一校验品牌术语、合规措辞与外链可用性，降低发布返工。",
    colors: ["#db2777", "#fb7185"],
    trigger: "文档草稿提交发布审批",
    guardrail: "检测出敏感承诺词时阻断自动发布",
    owner: "苏禾",
    steps: ["核对产品术语表与版本一致性", "标注需法务确认的条款段落"],
  },
  {
    id: "release",
    name: "发版说明",
    description: "合并提交记录与缺陷修复单，按受众生成内外两版更新日志。",
    colors: ["#7c3aed", "#c084fc"],
    trigger: "发布分支打上正式版本标签",
    guardrail: "破坏性变更必须置顶并附迁移指引",
    owner: "唐川",
    steps: ["聚类功能新增与性能改进项", "生成客户可读变更摘要"],
  },
];

const SAMPLE_DATA: AgentGalleryData = {
  title: "智能体画廊",
  subtitle: "覆盖核心业务流的自动化工作台预览",
  items: SAMPLE_ITEMS,
};

describe("AgentGallery", () => {
  afterEach(() => {
    cleanup();
  });

  it("默认居中展开第 4 项并展示其余 6 项收起侧条", () => {
    render(<AgentGallery data={SAMPLE_DATA} label="智能体画廊测试区" />);

    expect(screen.getByRole("region", { name: "智能体画廊测试区" })).toBeTruthy();
    expect(screen.getByText("流失预警。")).toBeTruthy();
    expect(screen.getByText(/持续监测活跃度骤降与工单激增信号/)).toBeTruthy();

    expect(screen.queryByRole("button", { name: "切换到「流失预警」智能体" })).toBeNull();
    expect(screen.getByRole("button", { name: "切换到「工单分诊」智能体" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "切换到「发版说明」智能体" })).toBeTruthy();
  });

  it("点击收起侧面板可切换展开项并回调 onIndexChange", () => {
    const history: Array<{ index: number; id: string }> = [];
    render(
      <AgentGallery
        data={SAMPLE_DATA}
        onIndexChange={(index, item) => {
          history.push({ index, id: item.id });
        }}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "切换到「线索补全」智能体" }));
    expect(screen.getByText("线索补全。")).toBeTruthy();
    expect(history).toEqual([{ index: 1, id: "leads" }]);
  });

  it("点击上一项与下一项按钮支持首尾循环切换", () => {
    render(<AgentGallery data={SAMPLE_DATA} defaultIndex={0} />);

    expect(screen.getByText("工单分诊。")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "上一个智能体" }));
    expect(screen.getByText("发版说明。")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "下一个智能体" }));
    expect(screen.getByText("工单分诊。")).toBeTruthy();
  });

  it("支持方向键 ArrowRight 与 ArrowLeft 切换当前智能体", () => {
    render(<AgentGallery data={SAMPLE_DATA} label="键盘导航画廊" />);

    const region = screen.getByRole("region", { name: "键盘导航画廊" });
    expect(screen.getByText("流失预警。")).toBeTruthy();

    fireEvent.keyDown(region, { key: "ArrowRight" });
    expect(screen.getByText("新客引导。")).toBeTruthy();

    fireEvent.keyDown(region, { key: "ArrowLeft" });
    expect(screen.getByText("流失预警。")).toBeTruthy();
  });

  it("支持通过 adapter 映射外部负载并正确处理空态与错误重试", () => {
    let retryCount = 0;
    const { rerender } = render(
      <AgentGallery
        data={{ heading: "业务工作台矩阵", agents: SAMPLE_ITEMS }}
        adapter={(raw) => ({ title: raw.heading, items: raw.agents })}
      />,
    );

    expect(screen.getByText("业务工作台矩阵")).toBeTruthy();
    expect(screen.getByText("流失预警。")).toBeTruthy();

    rerender(<AgentGallery data={{ items: [] }} />);
    expect(screen.getByText("暂无可展示的智能体")).toBeTruthy();

    rerender(
      <AgentGallery
        data={{ items: [] }}
        status="error"
        error="智能体配置拉取失败"
        onRetry={() => {
          retryCount += 1;
        }}
      />,
    );
    expect(screen.getByText("智能体配置拉取失败")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "重新加载" }));
    expect(retryCount).toBe(1);
  });
});
