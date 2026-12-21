/** 详情页安装、API、示例与可访问性分支：React canonical 与共享内核明确分流。 */
import { AccessibilityNotes } from "@/detail/accessibility-notes";
import { ApiTable } from "@/detail/api-table";
import { InstallBlock, PackageInstallBlock } from "@/detail/install-block";
import { KernelExamples } from "@/detail/kernel-examples";
import { MissingFrameworkCard } from "@/detail/missing-framework-card";
import { ReactSpecimens } from "@/detail/react-specimens";
import { TypesBlock } from "@/detail/types-block";
import { KERNEL_PACKAGE } from "@/registry/framework-docs";
import type { FrameworkDoc } from "@/registry/framework-docs/types";
import type { FrameworkId } from "@/registry/framework-support";
import { cliCommand } from "@/registry/helpers";
import { registryItemDeps } from "@/registry/registry-items";
import type { ComponentDoc } from "@/registry/registry.types";
import { readComponentTypes } from "@/registry/source";

interface DetailBranchProps {
  component: ComponentDoc;
  framework: FrameworkId;
  kernel?: FrameworkDoc;
}

export const DetailInstall = ({ component, framework, kernel }: DetailBranchProps) => {
  if (framework === "react") {
    return (
      <InstallBlock
        command={cliCommand(component)}
        deps={registryItemDeps(component.registryName)}
        targetPath={`components/ui/${component.registryName}.tsx`}
      />
    );
  }
  if (!kernel) return <MissingFrameworkCard title="安装" />;
  return (
    <PackageInstallBlock
      packageName={KERNEL_PACKAGE}
      importPath={kernel.importPath}
      notes={kernel.setupNotes}
    />
  );
};

export const DetailApi = ({ component, framework, kernel }: DetailBranchProps) => {
  if (framework === "react") return <ApiTable props={component.api} splitEvents />;
  if (!kernel) return <MissingFrameworkCard title="Attributes" />;
  return (
    <ApiTable
      props={kernel.api}
      title="Attributes"
      description="共享 Web Components 内核的 attribute API；命名带元素前缀，避免与 canonical React props 混淆。"
    />
  );
};

export const DetailTypes = async ({ component, framework }: DetailBranchProps) => {
  if (framework !== "react") return null;
  const types = await readComponentTypes(component.registryName);
  return types ? (
    <TypesBlock
      fileName={`${component.registryName}.types.ts`}
      code={types.code}
      html={types.html}
    />
  ) : null;
};

export const DetailExamples = ({
  component,
  framework,
  kernel,
  responsive,
}: DetailBranchProps & { responsive: boolean }) => {
  if (framework === "react")
    return <ReactSpecimens component={component} responsive={responsive} />;
  return kernel ? <KernelExamples examples={kernel.examples} /> : null;
};

export const DetailAccessibility = ({ component, framework, kernel }: DetailBranchProps) => (
  <AccessibilityNotes
    notes={framework === "react" ? component.accessibility : (kernel?.accessibility ?? [])}
  />
);
