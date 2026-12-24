import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { LogoMarquee, type MarqueeLogo } from "../../index.js";

const SAMPLE_LOGOS: readonly MarqueeLogo[] = [
  {
    name: "Lumen",
    svg: (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
        <circle cx="12" cy="12" r="9" />
      </svg>
    ),
    color: "#2563eb",
    scale: 0.9,
    href: "https://lumen.example.com",
  },
  {
    name: "Northwind",
    svg: (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
        <rect x="4" y="4" width="16" height="16" rx="4" />
      </svg>
    ),
    color: "#059669",
  },
  {
    name: "Kestrel",
    src: "https://cdn.example.com/kestrel.svg",
    color: "#ea580c",
  },
  {
    name: "Vektor",
    href: "javascript:alert(1)",
  },
];

describe("LogoMarquee", () => {
  it("渲染双行品牌跑马灯、引导标题与安全外链，并对重复副本标记 aria-hidden", () => {
    const { container } = render(
      <LogoMarquee
        caption="以下团队正在使用"
        logos={SAMPLE_LOGOS}
        rows={2}
        labels="beside"
        speed={36}
        gap={56}
      />,
    );

    expect(screen.getByRole("region", { name: "使用本产品的团队与品牌标识" })).toBeTruthy();
    expect(screen.getByText("以下团队正在使用")).toBeTruthy();

    const rows = container.querySelectorAll("[data-lm-row]");
    expect(rows).toHaveLength(2);

    const hiddenSets = container.querySelectorAll('[data-lm-set][aria-hidden="true"]');
    expect(hiddenSets.length).toBeGreaterThanOrEqual(2);

    const lumenLink = screen.getByRole("link", { name: "Lumen" });
    expect(lumenLink.getAttribute("href")).toBe("https://lumen.example.com/");
    expect(lumenLink.getAttribute("rel")).toBe("noopener noreferrer");

    expect(screen.queryByRole("link", { name: "Vektor" })).toBeNull();
    expect(screen.getAllByText("Vektor").length).toBeGreaterThanOrEqual(1);
  });

  it("支持图片加载失败自动回退首字母徽标、指针拖拽状态与点击回调", () => {
    const onLogoClick = vi.fn<(logo: MarqueeLogo, index: number) => void>();
    const { container } = render(
      <LogoMarquee logos={SAMPLE_LOGOS} labels="none" onLogoClick={onLogoClick} />,
    );

    const img = container.querySelector('img[src="https://cdn.example.com/kestrel.svg"]');
    if (!img) throw new Error("missing image");
    fireEvent.error(img);

    const northwindBtn = screen.getByRole("button", { name: "Northwind" });
    fireEvent.click(northwindBtn);
    expect(onLogoClick).toHaveBeenCalledTimes(1);
    expect(onLogoClick.mock.calls[0]?.[0].name).toBe("Northwind");

    const row = container.querySelector("[data-lm-row]");
    if (!row) throw new Error("missing marquee row");
    fireEvent.pointerDown(row, { button: 0, pointerId: 1, clientX: 100 });
    fireEvent.pointerMove(row, { pointerId: 1, clientX: 140 });
    expect(row.getAttribute("data-dragging")).toBe("true");
    fireEvent.pointerUp(row, { pointerId: 1, clientX: 140 });
    expect(row.getAttribute("data-dragging")).toBeNull();
    fireEvent.click(northwindBtn);
    expect(onLogoClick).toHaveBeenCalledTimes(1);
  });

  it("支持通过 adapter 接入外部数据以及空态与错误重试视图", () => {
    interface PartnerPayload {
      heading: string;
      partners: { title: string; tint: string }[];
    }

    const payload: PartnerPayload = {
      heading: "生态合作伙伴",
      partners: [
        { title: "Solstice", tint: "#7c3aed" },
        { title: "Meridian", tint: "#0891b2" },
      ],
    };

    render(
      <LogoMarquee
        data={payload}
        adapter={(source) => ({
          caption: source.heading,
          logos: source.partners.map((partner) => ({
            name: partner.title,
            color: partner.tint,
          })),
        })}
        labels="below"
      />,
    );

    expect(screen.getByText("生态合作伙伴")).toBeTruthy();
    expect(screen.getAllByText("Solstice").length).toBeGreaterThanOrEqual(1);

    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<LogoMarquee logos={[]} status="empty" />);
    expect(screen.getByText("暂无品牌标识")).toBeTruthy();

    rerender(<LogoMarquee logos={[]} status="error" error="品牌墙拉取失败" onRetry={onRetry} />);
    expect(screen.getByText("品牌墙拉取失败")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
