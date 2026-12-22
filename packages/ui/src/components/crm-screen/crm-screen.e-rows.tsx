"use client";

/**
 * CrmScreen 客户表格行与可编辑字段单元格封装。
 */
import { formatCrmAmount } from "./crm-screen.a-model.js";
import { CrmInlineTextCell, CrmStageCell, type CrmEditingCell } from "./crm-screen.d-cells.js";
import type {
  CrmCompanyRecord,
  CrmEditableField,
  CrmPipelineStage,
  CrmScreenLabels,
} from "./crm-screen.types.js";

export interface CrmRowEditProps {
  company: CrmCompanyRecord;
  editing: CrmEditingCell | null;
  labels: CrmScreenLabels;
  formatValue?: (value: number) => string;
  onStartEdit: (cell: CrmEditingCell) => void;
  onCommitEdit: (companyId: string, field: CrmEditableField, value: string | number) => void;
  onCancelEdit: () => void;
}

const CrmCompanyNameCell = ({
  company,
  selected,
  onSelect,
}: {
  company: CrmCompanyRecord;
  selected: boolean;
  onSelect: (id: string) => void;
}) => (
  <td className="border-b border-border px-3 py-2">
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onSelect(company.id)}
      className="box-border flex w-full cursor-pointer appearance-none flex-col items-start gap-0.5 rounded-md border-0 bg-transparent p-0.5 text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
    >
      <span className="text-xs font-semibold text-foreground">{company.name}</span>
      {company.industry && (
        <span className="text-[11px] text-muted-foreground">{company.industry}</span>
      )}
    </button>
  </td>
);

const CrmStageTableCell = (
  props: CrmRowEditProps & { stage?: CrmPipelineStage; stages: readonly CrmPipelineStage[] },
) => {
  const { company, editing } = props;
  const stageEditing = editing?.companyId === company.id && editing.field === "stageId";
  return (
    <td className="border-b border-border px-3 py-2">
      <CrmStageCell
        company={company}
        stage={props.stage}
        stages={props.stages}
        isEditing={stageEditing}
        labels={props.labels}
        onStartEdit={() => props.onStartEdit({ companyId: company.id, field: "stageId" })}
        onCommit={(next) => {
          props.onCommitEdit(company.id, "stageId", next);
          props.onCancelEdit();
        }}
        onCancel={props.onCancelEdit}
      />
    </td>
  );
};

const CrmOwnerTableCell = (props: CrmRowEditProps) => (
  <td className="border-b border-border px-3 py-2">
    <CrmInlineTextCell
      companyName={props.company.name}
      fieldLabel={props.labels.fieldOwner}
      displayText={props.company.owner}
      inputType="text"
      initialValue={props.company.owner}
      isEditing={props.editing?.companyId === props.company.id && props.editing.field === "owner"}
      labels={props.labels}
      onStartEdit={() => props.onStartEdit({ companyId: props.company.id, field: "owner" })}
      onCommit={(next) => {
        const trimmed = next.trim();
        if (trimmed && trimmed !== props.company.owner) {
          props.onCommitEdit(props.company.id, "owner", trimmed);
        }
        props.onCancelEdit();
      }}
      onCancel={props.onCancelEdit}
    />
  </td>
);

const CrmAmountTableCell = (props: CrmRowEditProps) => (
  <td className="border-b border-border px-3 py-2">
    <CrmInlineTextCell
      companyName={props.company.name}
      fieldLabel={props.labels.fieldAmount}
      displayText={formatCrmAmount(props.company.amount, props.formatValue)}
      inputType="number"
      initialValue={String(props.company.amount)}
      isEditing={props.editing?.companyId === props.company.id && props.editing.field === "amount"}
      labels={props.labels}
      onStartEdit={() => props.onStartEdit({ companyId: props.company.id, field: "amount" })}
      onCommit={(raw) => {
        const parsed = Number(raw);
        if (Number.isFinite(parsed) && parsed >= 0 && parsed !== props.company.amount) {
          props.onCommitEdit(props.company.id, "amount", parsed);
        }
        props.onCancelEdit();
      }}
      onCancel={props.onCancelEdit}
    />
  </td>
);

export interface CrmCompanyTableRowProps extends CrmRowEditProps {
  stage?: CrmPipelineStage;
  stages: readonly CrmPipelineStage[];
  selected: boolean;
  onSelectCompany: (id: string) => void;
}

export const CrmCompanyTableRow = (props: CrmCompanyTableRowProps) => (
  <tr
    data-slot="crm-company-row"
    data-company-id={props.company.id}
    data-selected={props.selected ? "true" : undefined}
    className={props.selected ? "bg-secondary/75" : "bg-card hover:bg-accent/40"}
  >
    <CrmCompanyNameCell
      company={props.company}
      selected={props.selected}
      onSelect={props.onSelectCompany}
    />
    <CrmStageTableCell {...props} />
    <CrmOwnerTableCell {...props} />
    <CrmAmountTableCell {...props} />
    <td className="border-b border-border px-3 py-2 font-mono text-xs text-foreground tabular-nums">
      {props.company.probability !== undefined ? `${props.company.probability}%` : "—"}
    </td>
    <td className="border-b border-border px-3 py-2 font-mono text-xs text-muted-foreground tabular-nums">
      {props.company.nextFollowUp ?? "—"}
    </td>
  </tr>
);
