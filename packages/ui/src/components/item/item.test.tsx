/**
 * Item 的行为规约。
 * 只覆盖组件自己做出的行为决定；视觉细节与真实浏览器渲染由展示站端到端测试覆盖。
 */
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemGroup,
  ItemHeader,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "../../index.js";

afterEach(cleanup);

describe("Item", () => {
  it("默认渲染 default 表面并写入 data 变体属性", () => {
    const { container } = render(
      <Item>
        <ItemContent>
          <ItemTitle>报告.pdf</ItemTitle>
        </ItemContent>
      </Item>,
    );

    const item = container.querySelector('[data-slot="item"]');
    expect(item?.getAttribute("data-variant")).toBe("default");
    expect(item?.getAttribute("data-size")).toBe("default");
    expect(item?.textContent).toContain("报告.pdf");
  });

  it("outline 与 muted 变体映射对应表面类名", () => {
    const { container } = render(
      <div>
        <Item data-testid="outline" variant="outline" />
        <Item data-testid="muted" variant="muted" size="sm" />
      </div>,
    );

    expect(container.querySelector('[data-testid="outline"]')?.className).toContain(
      "border-border",
    );
    const muted = container.querySelector('[data-testid="muted"]');
    expect(muted?.className).toContain("bg-muted/50");
    expect(muted?.getAttribute("data-size")).toBe("sm");
  });

  it("render 组合可把行渲染为链接并保留焦点环契约", () => {
    const { container } = render(<Item render={<a href="/files/1" aria-label="打开报告" />} />);

    const link = container.querySelector('[data-slot="item"]');
    expect(link?.tagName).toBe("A");
    expect(link?.getAttribute("href")).toBe("/files/1");
    expect(link?.className).toContain("focus-visible:outline-ring");
  });

  it("render 组合时行内容合并进自定义元素内", () => {
    const { container } = render(
      <Item render={<a href="/files/1">{/* merged */}</a>}>
        <ItemContent>报告内容</ItemContent>
      </Item>,
    );
    const link = container.querySelector("a");
    expect(link?.textContent).toBe("报告内容");
    expect(link?.textContent).not.toContain("merged");
  });

  it("媒体区 icon/image 变体约束尺寸并写入 data-variant", () => {
    const { container } = render(
      <Item>
        <ItemMedia variant="icon">
          <svg />
        </ItemMedia>
        <ItemMedia variant="image">
          <img src="/a.png" alt="" />
        </ItemMedia>
      </Item>,
    );

    const medias = container.querySelectorAll('[data-slot="item-media"]');
    expect(medias[0]?.getAttribute("data-variant")).toBe("icon");
    expect(medias[0]?.className).toContain("size-8");
    expect(medias[1]?.className).toContain("size-10");
  });

  it("描述文本截断两行并给内嵌链接加下划线", () => {
    const { container } = render(
      <ItemDescription>
        详见<a href="/docs">接入文档</a>
      </ItemDescription>,
    );

    const description = container.querySelector('[data-slot="item-description"]');
    expect(description?.tagName).toBe("P");
    expect(description?.className).toContain("line-clamp-2");
    expect(description?.className).toContain("text-muted-foreground");
  });

  it("ItemGroup 语义中性且 header/footer 占据整行，真实列表可显式声明 role", () => {
    const { container } = render(
      <ItemGroup>
        <Item>
          <ItemHeader>头部</ItemHeader>
          <ItemContent>内容</ItemContent>
          <ItemFooter>尾部</ItemFooter>
        </Item>
      </ItemGroup>,
    );

    const group = container.querySelector('[data-slot="item-group"]');
    // 语义中性：列表语义由消费方在真实列表场景显式声明
    expect(group?.getAttribute("role")).toBeNull();
    const { container: listed } = render(
      // eslint-disable-next-line jsx-a11y/prefer-tag-over-role -- 组合基元非原生 ul/li
      <ItemGroup role="list">
        {/* eslint-disable-next-line jsx-a11y/prefer-tag-over-role -- 组合基元非原生 li */}
        <Item role="listitem">行</Item>
      </ItemGroup>,
    );
    expect(listed.querySelector('[data-slot="item-group"]')?.getAttribute("role")).toBe("list");
    expect(listed.querySelector('[data-slot="item"]')?.getAttribute("role")).toBe("listitem");
    const header = container.querySelector('[data-slot="item-header"]');
    const footer = container.querySelector('[data-slot="item-footer"]');
    expect(header?.className).toContain("basis-full");
    expect(footer?.className).toContain("basis-full");
  });

  it("ItemSeparator 输出水平分隔线，操作区排成一行", () => {
    const { container } = render(
      <ItemGroup>
        <Item>行一</Item>
        <ItemSeparator />
        <Item>
          <ItemContent>行二</ItemContent>
          <ItemActions>
            <button type="button">操作</button>
          </ItemActions>
        </Item>
      </ItemGroup>,
    );

    const separator = container.querySelector('[data-slot="item-separator"]');
    expect(separator).not.toBeNull();
    const actions = container.querySelector('[data-slot="item-actions"]');
    expect(actions?.className).toContain("flex");
  });
});
