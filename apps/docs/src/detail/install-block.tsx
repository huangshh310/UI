"use client";

/**
 * 安装面板：「CLI」页签直接呈现一行源码分发命令，「手动」页签列出依赖与源码位置；
 * 依赖清单常驻展示，数据来自 registry.json（精确版本与组件间依赖）。
 */
import { Tabs } from "@base-ui/react/tabs";
import type { RegistryItemDeps } from "@/registry/registry-items";
import { IntentLink } from "@/site/intent-link";
import { CopyButton } from "./copy-button";
import { TAB_CLASSES, TAB_LIST_CLASSES } from "./panel-tabs";

interface InstallBlockProps {
  command: string;
  deps: RegistryItemDeps;
  targetPath: string;
}

const CODE_BADGE =
  "mx-1 rounded-md bg-(--site-stage) px-1.5 py-0.5 font-mono text-xs text-foreground";

const CommandLine = ({ command, label }: { command: string; label: string }) => (
  <div className="flex items-center justify-between gap-4 rounded-[10px] bg-(--site-stage) py-1.5 pr-1.5 pl-3.5">
    <code className="overflow-x-auto font-mono text-[13px] whitespace-nowrap text-foreground">
      <span aria-hidden="true" className="mr-2.5 text-muted-foreground select-none">
        $
      </span>
      {command}
    </code>
    <CopyButton text={command} label={label} />
  </div>
);

const ManualSteps = ({ deps, targetPath }: Omit<InstallBlockProps, "command">) => (
  <ol className="flex list-decimal flex-col gap-4 pl-5 text-sm text-muted-foreground">
    {deps.dependencies.length > 0 && (
      <li>
        <div className="mt-1.5">
          <CommandLine
            command={`pnpm add ${deps.dependencies.join(" ")}`}
            label="复制依赖安装命令"
          />
        </div>
      </li>
    )}
    {deps.components.length > 0 && (
      <li>
        先按同样方式安装依赖的组件：
        {deps.components.map((name) => (
          <code key={name} className={CODE_BADGE}>
            {name}
          </code>
        ))}
      </li>
    )}
    <li>
      将「源码」页签中的源码保存至
      <code className={CODE_BADGE}>{targetPath}</code>。
    </li>
    <li>
      确认项目包含 <code className={CODE_BADGE}>@/lib/utils</code> 的 cn 函数及主题颜色变量。
    </li>
  </ol>
);

const DependencyList = ({ deps }: { deps: RegistryItemDeps }) => (
  <dl
    data-testid="dependency-list"
    className="mt-5 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[auto_minmax(0,1fr)]"
  >
    <dt className="text-xs font-medium text-muted-foreground">npm 依赖</dt>
    <dd className="m-0 flex flex-wrap gap-1.5">
      {deps.dependencies.length > 0 ? (
        deps.dependencies.map((name) => (
          <code key={name} className={CODE_BADGE}>
            {name}
          </code>
        ))
      ) : (
        <span className="text-xs text-muted-foreground">无（仅需 @/lib/utils 的 cn）</span>
      )}
    </dd>
    <dt className="text-xs font-medium text-muted-foreground">组件依赖</dt>
    <dd className="m-0 flex flex-wrap gap-1.5">
      {deps.components.length > 0 ? (
        deps.components.map((name) => (
          <IntentLink
            key={name}
            href={`/components/${name}`}
            className={`${CODE_BADGE} hover:underline`}
          >
            {name}
          </IntentLink>
        ))
      ) : (
        <span className="text-xs text-muted-foreground">无</span>
      )}
    </dd>
  </dl>
);

export const InstallBlock = ({ command, deps, targetPath }: InstallBlockProps) => (
  <section
    data-testid="install-block"
    aria-labelledby="install-title"
    className="rounded-2xl bg-(--site-surface) p-5 shadow-xs"
  >
    <Tabs.Root defaultValue="cli">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 id="install-title" className="text-lg font-semibold tracking-tight">
          安装
        </h2>
        <Tabs.List className={TAB_LIST_CLASSES}>
          <Tabs.Tab value="cli" className={TAB_CLASSES}>
            CLI
          </Tabs.Tab>
          <Tabs.Tab value="manual" className={TAB_CLASSES}>
            手动
          </Tabs.Tab>
        </Tabs.List>
      </div>
      <Tabs.Panel value="cli" className="outline-none">
        <CommandLine command={command} label="复制安装命令" />
      </Tabs.Panel>
      <Tabs.Panel value="manual" className="outline-none">
        <ManualSteps deps={deps} targetPath={targetPath} />
      </Tabs.Panel>
    </Tabs.Root>
    <DependencyList deps={deps} />
  </section>
);

interface PackageInstallBlockProps {
  packageName: string;
  importPath: string;
  notes: string[];
}

/** 共享 Web Components 内核的包安装面板；明确区别于 canonical React 的 CLI 源码分发 */
export const PackageInstallBlock = ({
  packageName,
  importPath,
  notes,
}: PackageInstallBlockProps) => (
  <section
    data-testid="install-block"
    aria-labelledby="install-title"
    className="rounded-2xl bg-(--site-surface) p-5 shadow-xs"
  >
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 id="install-title" className="text-lg font-semibold tracking-tight">
          安装
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          当前框架使用共享 Web Components 内核，而不是 React CLI 源码分发。
        </p>
      </div>
    </div>
    <CommandLine command={`pnpm add ${packageName}`} label="复制内核安装命令" />
    <div className="mt-4 rounded-[10px] bg-(--site-stage) px-3.5 py-2.5">
      <div className="font-mono text-[13px] text-foreground">import "{importPath}";</div>
      <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 text-sm text-muted-foreground">
        {notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    </div>
  </section>
);
