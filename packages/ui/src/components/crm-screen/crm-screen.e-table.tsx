"use client";

/**
 * CrmScreen 可排序数据表格。
 */
import { useId, useState } from "react";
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
}

const CRM_STATIC_TH_CLASS =
  "border-b border-border bg-background px-3 py-2 text-left text-[11px] font-semibold text-muted-foreground";

const CrmTableHead = (props: {
  sortField: CrmSortField;
  sortDirection: CrmSortDirection;
  labels: CrmScreenLabels;
  onSortColumn: (field: CrmSortField) => void;
}) => (
  <thead className="sticky top-0 z-10">
    <tr>
      <CrmSortHeaderCell
        field="name"
        label={props.labels.fieldCompanyName}
        activeField={props.sortField}
        direction={props.sortDirection}
        onSort={props.onSortColumn}
      />
      <th scope="col" className={CRM_STATIC_TH_CLASS}>
        {props.labels.fieldStage}
      </th>
      <th scope="col" className={CRM_STATIC_TH_CLASS}>
        {props.labels.fieldOwner}
      </th>
      <CrmSortHeaderCell
        field="amount"
        label={props.labels.fieldAmount}
        activeField={props.sortField}
        direction={props.sortDirection}
        onSort={props.onSortColumn}
      />
      <CrmSortHeaderCell
        field="probability"
        label={props.labels.fieldProbability}
        activeField={props.sortField}
        direction={props.sortDirection}
        onSort={props.onSortColumn}
      />
      <CrmSortHeaderCell
        field="nextFollowUp"
        label={props.labels.fieldNextFollowUp}
        activeField={props.sortField}
        direction={props.sortDirection}
        onSort={props.onSortColumn}
      />
    </tr>
  </thead>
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
}) => {
  const stageMap = new Map(props.stages.map((stage) => [stage.id, stage]));
  if (props.companies.length === 0) {
    return (
      <tbody>
        <tr>
          <td colSpan={6} className="px-4 py-10 text-center text-xs text-muted-foreground">
            {props.labels.emptyTableHint}
          </td>
        </tr>
      </tbody>
    );
  }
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
        <table className="w-full min-w-[640px] border-collapse text-left">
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
          />
        </table>
      </div>
    </section>
  );
};
