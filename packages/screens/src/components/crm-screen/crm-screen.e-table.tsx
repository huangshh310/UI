"use client";

/**
 * CrmScreen 可排序数据表格。
 */
import { Building2, Calendar, CircleDot, Gauge, Hash, Plus, Tag, User } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { CrmSortHeaderCell, type CrmEditingCell } from "./crm-screen.d-cells.js";
import { CrmCompanyTableRow } from "./crm-screen.e-rows.js";
import type {
  CrmCompanyRecord,
  CrmEditableField,
  CrmPipelineStage,
  CrmScreenLabels,
  CrmSortDirection,
  CrmSortField,
} from "./crm-screen.types.js";
import { crmScrollAreaClass } from "./crm-screen.variants.js";

export interface CrmDataTableProps {
  companies: readonly CrmCompanyRecord[];
  stages: readonly CrmPipelineStage[];
  selectedCompanyId: string;
  sortField: CrmSortField;
  sortDirection: CrmSortDirection;
  labels: CrmScreenLabels;
  formatValue?: (value: number) => string;
  onSortColumn: (field: CrmSortField) => void;
  onSelectCompany: (companyId: string) => void;
  onCommitEdit: (companyId: string, field: CrmEditableField, value: string | number) => void;
  onOpenCreate?: () => void;
}

const CRM_STATIC_TH_CLASS =
  "border-b border-r border-border/50 bg-card px-2.5 py-2 text-left text-[11px] font-medium text-muted-foreground last:border-r-0";
const CRM_TH_ICON_CLASS = "size-3 shrink-0 text-muted-foreground/80";

const CrmStaticTh = ({ label, icon }: { label: string; icon: ReactNode }) => (
  <th scope="col" className={CRM_STATIC_TH_CLASS}>
    <span className="inline-flex items-center gap-1.5">
      {icon}
      {label}
    </span>
  </th>
);

interface CrmColumnDef {
  key: string;
  field?: CrmSortField;
  labelKey:
    | "fieldCompanyName"
    | "fieldIndustry"
    | "fieldOwner"
    | "fieldAmount"
    | "fieldStage"
    | "fieldProbability"
    | "fieldNextFollowUp";
  Icon: typeof Building2;
}

const CRM_COLUMNS: readonly CrmColumnDef[] = [
  { key: "name", field: "name", labelKey: "fieldCompanyName", Icon: Building2 },
  { key: "industry", labelKey: "fieldIndustry", Icon: Tag },
  { key: "owner", labelKey: "fieldOwner", Icon: User },
  { key: "amount", field: "amount", labelKey: "fieldAmount", Icon: Hash },
  { key: "stage", labelKey: "fieldStage", Icon: CircleDot },
  { key: "probability", field: "probability", labelKey: "fieldProbability", Icon: Gauge },
  { key: "nextFollowUp", field: "nextFollowUp", labelKey: "fieldNextFollowUp", Icon: Calendar },
];

const CrmTableHead = ({
  sortField,
  sortDirection,
  labels,
  onSortColumn,
}: {
  sortField: CrmSortField;
  sortDirection: CrmSortDirection;
  labels: CrmScreenLabels;
  onSortColumn: (field: CrmSortField) => void;
}) => (
  <thead className="sticky top-0 z-10">
    <tr>
      {CRM_COLUMNS.map(({ key, field, labelKey, Icon }) => {
        const icon = <Icon className={CRM_TH_ICON_CLASS} aria-hidden="true" />;
        const label = labels[labelKey];
        if (!field) return <CrmStaticTh key={key} label={label} icon={icon} />;
        return (
          <CrmSortHeaderCell
            key={key}
            field={field}
            label={label}
            icon={icon}
            activeField={sortField}
            direction={sortDirection}
            onSort={onSortColumn}
          />
        );
      })}
    </tr>
  </thead>
);

const CrmTableAddRow = ({
  selectedIndex,
  onOpenCreate,
}: {
  selectedIndex: number;
  onOpenCreate?: () => void;
}) => (
  <tr>
    <td colSpan={7} className="border-b border-border/40 bg-card px-2.5 py-1.5">
      <div className="flex items-center justify-between gap-2">
        {onOpenCreate ? (
          <button
            type="button"
            onClick={onOpenCreate}
            className="box-border inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded border-0 bg-transparent px-1 py-0.5 text-xs text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none"
          >
            <Plus className="size-3" aria-hidden="true" />
            <span>添加一行</span>
          </button>
        ) : (
          <span />
        )}
        <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
          {selectedIndex >= 0 ? `A${selectedIndex + 1}` : "A1"}
        </span>
      </div>
    </td>
  </tr>
);

const CrmTableBody = (props: {
  companies: readonly CrmCompanyRecord[];
  stages: readonly CrmPipelineStage[];
  selectedCompanyId: string;
  editing: CrmEditingCell | null;
  labels: CrmScreenLabels;
  formatValue?: (value: number) => string;
  onSelectCompany: (id: string) => void;
  onStartEdit: (cell: CrmEditingCell) => void;
  onCommitEdit: (companyId: string, field: CrmEditableField, value: string | number) => void;
  onCancelEdit: () => void;
  onOpenCreate?: () => void;
}) => {
  const stageMap = new Map(props.stages.map((stage) => [stage.id, stage]));
  if (props.companies.length === 0) {
    return (
      <tbody>
        <tr>
          <td colSpan={7} className="px-4 py-10 text-center text-xs text-muted-foreground">
            {props.labels.emptyTableHint}
          </td>
        </tr>
      </tbody>
    );
  }
  const selectedIndex = props.companies.findIndex((item) => item.id === props.selectedCompanyId);
  return (
    <tbody>
      {props.companies.map((company) => (
        <CrmCompanyTableRow
          key={company.id}
          company={company}
          stage={stageMap.get(company.stageId)}
          stages={props.stages}
          selected={company.id === props.selectedCompanyId}
          editing={props.editing}
          labels={props.labels}
          formatValue={props.formatValue}
          onSelectCompany={props.onSelectCompany}
          onStartEdit={props.onStartEdit}
          onCommitEdit={props.onCommitEdit}
          onCancelEdit={props.onCancelEdit}
        />
      ))}
      <CrmTableAddRow selectedIndex={selectedIndex} onOpenCreate={props.onOpenCreate} />
    </tbody>
  );
};

export const CrmDataTable = (props: CrmDataTableProps) => {
  const regionId = useId();
  const [editing, setEditing] = useState<CrmEditingCell | null>(null);

  return (
    <section
      aria-label={`${props.labels.tableRegionLabel} (${regionId})`}
      data-slot="crm-table-region"
      className="flex min-h-0 flex-1 flex-col bg-card"
    >
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={crmScrollAreaClass}
      >
        <table className="w-full min-w-[680px] border-collapse text-left">
          <CrmTableHead
            sortField={props.sortField}
            sortDirection={props.sortDirection}
            labels={props.labels}
            onSortColumn={props.onSortColumn}
          />
          <CrmTableBody
            companies={props.companies}
            stages={props.stages}
            selectedCompanyId={props.selectedCompanyId}
            editing={editing}
            labels={props.labels}
            formatValue={props.formatValue}
            onSelectCompany={props.onSelectCompany}
            onStartEdit={setEditing}
            onCommitEdit={props.onCommitEdit}
            onCancelEdit={() => setEditing(null)}
            onOpenCreate={props.onOpenCreate}
          />
        </table>
      </div>
    </section>
  );
};
