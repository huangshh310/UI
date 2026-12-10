"use client";

import { ResizablePanels } from "@matt-ui/ui";

const NavPane = () => (
  <div className="flex h-full flex-col gap-1.5 bg-secondary/45 p-3">
    <span className="font-mono text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
      Workspace
    </span>
    {["组件库", "展示站", "Registry"].map((label, idx) => (
      <span
        key={label}
        className={
          idx === 0
            ? "rounded-lg bg-signal/12 px-2.5 py-1 text-xs font-medium text-info dark:bg-signal/22"
            : "rounded-lg px-2.5 py-1 text-xs text-muted-foreground"
        }
      >
        {label}
      </span>
    ))}
  </div>
);

const EditorPane = () => (
  <div className="flex h-full flex-col gap-1 bg-card p-3">
    <span className="font-mono text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
      Editor · menubar.tsx
    </span>
    <pre className="m-0 font-mono text-xs leading-relaxed text-foreground">
      {`<Menubar menus={menus} />`}
    </pre>
  </div>
);

const PreviewPane = () => (
  <div className="flex h-full flex-col justify-between bg-secondary/35 p-3 dark:bg-white/[0.03]">
    <span className="font-mono text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
      Preview
    </span>
    <span className="text-xs text-muted-foreground">
      右列内部继续上下分栏：编辑器在上、实时预览在下。
    </span>
  </div>
);

/** 嵌套双向分栏：外层左右，右列内部再上下拆分。 */
export default function ResizablePanelsNestedDemo() {
  return (
    <ResizablePanels
      className="h-56 w-full shadow-md"
      panels={[
        { id: "nested-nav", defaultSize: 26, minSize: 18, content: <NavPane /> },
        {
          id: "nested-main",
          defaultSize: 74,
          minSize: 40,
          content: (
            <ResizablePanels
              orientation="vertical"
              variant="flush"
              handleStyle="line"
              className="h-full"
              panels={[
                { id: "nested-editor", defaultSize: 60, minSize: 30, content: <EditorPane /> },
                { id: "nested-preview", defaultSize: 40, minSize: 22, content: <PreviewPane /> },
              ]}
            />
          ),
        },
      ]}
    />
  );
}
