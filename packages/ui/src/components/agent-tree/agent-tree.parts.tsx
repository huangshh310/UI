"use client";

/**
 * AgentTree 的递归节点分支与部件出口。
 * 交互状态由外层 AgentTree 统一持有，这里只负责排版与无障碍属性。
 */
import { AgentTreeConnectorFan } from "./agent-tree.connector.js";
import { NodeCard } from "./agent-tree.node.js";
import type { AgentTreeNodeViewProps } from "./agent-tree.node.js";

export { AgentTreeHeader } from "./agent-tree.header.js";

/**
 * 递归渲染节点卡与子代理分支；折叠的子树保留在 DOM 中但高度归零且不可聚焦，以完成高度过渡动画。
 * 组织图式布局：全链路 w-max + min-w-full 自下而上收缩包裹，列宽随子树内容确定，
 * 树的总宽度成为布局宽度而非溢出，宽于面板时由外层容器统一横向滚动，
 * 折叠动画的 overflow-hidden 因此不会裁剪任何内容。
 */
export const AgentTreeNodeBranch = (props: AgentTreeNodeViewProps) => {
  const { node, collapsedIds } = props;
  const children = node.children ?? [];
  const collapsed = collapsedIds.includes(node.id);
  return (
    <div
      data-slot="agent-tree-branch"
      data-agent-tree-branch
      className="flex w-max min-w-full flex-col items-center"
    >
      <div data-agent-tree-cardwrap className="w-64 shrink-0">
        <NodeCard {...props} />
      </div>
      {children.length > 0 && (
        <div
          className="grid w-full transition-[grid-template-rows] duration-(--ui-duration-normal) motion-reduce:transition-none"
          style={{ gridTemplateRows: collapsed ? "0fr" : "1fr" }}
        >
          <div className="overflow-hidden" inert={collapsed}>
            <div data-agent-tree-fanwrap className="flex w-max min-w-full flex-col items-center">
              <AgentTreeConnectorFan childCount={children.length} />
              <div data-agent-tree-row className="flex items-stretch gap-3">
                {children.map((child) => (
                  <div key={child.id} className="w-max">
                    <AgentTreeNodeBranch {...props} node={child} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
