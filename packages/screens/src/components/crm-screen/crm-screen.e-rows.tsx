"use client";

/**
 * CrmScreen 客户表格行与可编辑字段单元格封装。
 */
import { cn } from "@matt-ui/utils";
import { formatCrmAmount } from "./crm-screen.a-model.js";
import { CrmInlineTextCell, CrmStageCell, type CrmEditingCell } from "./crm-screen.d-cells.js";
import type {
  CrmCompanyRecord,
  CrmEditableField,
  CrmPipelineStage,
  CrmScreenLabels,
  CrmStageTone,
} from "./crm-screen.types.js";
import { crmIndustryBadgeVariants, crmMonogramVariants } from "./crm-screen.variants.js";

const TONE_CYCLE: readonly CrmStageTone[] = [
  "neutral",
  "primary",
  "destructive",
  "warning",
  "success",
];

const pickDeterministicTone = (seed: string): CrmStageTone => {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 997;
  }
  return TONE_CYCLE[Math.abs(hash) % TONE_CYCLE.length] ?? "neutral";
};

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
}) => {
  const monogram = company.name.trim().charAt(0) || "C";
  const tone = pickDeterministicTone(company.name);
  return (
    <td
      className={cn(
        "border-b border-r border-border/50 px-2.5 py-1.5",
        selected && "bg-signal/[0.04] ring-1 ring-inset ring-signal/80",
      )}
    >
      <button
        type="button"
        aria-pressed={selected}
        onClick={() => onSelect(company.id)}
        className="box-border flex w-full cursor-pointer appearance-none items-center gap-2 rounded border-0 bg-transparent p-0.5 text-left text-xs font-medium text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
      >
        <span
          aria-hidden="true"
          className={cn(
            "inline-block size-3 shrink-0 rounded-[3px] border",
            selected ? "border-signal bg-signal/20" : "border-border bg-card",
          )}
        />
        <span className={crmMonogramVariants({ tone })} aria-hidden="true">
          {monogram}
        </span>
        {company.name}
      </button>
    </td>
  );
};

const CrmIndustryTableCell = ({ industry }: { industry?: string }) => (
  <td className="border-b border-r border-border/50 px-2.5 py-1.5">
    {industry ? (
      <span className={crmIndustryBadgeVariants({ tone: pickDeterministicTone(industry) })}>
        {industry}
      </span>
    ) : (
      <span className="text-xs text-muted-foreground">—</span>
    )}
  </td>
);

const CrmStageTableCell = (
  props: CrmRowEditProps & { stage?: CrmPipelineStage; stages: readonly CrmPipelineStage[] },
) => {
  const { company, editing } = props;
  const stageEditing = editing?.companyId === company.id && editing.field === "stageId";
  return (
    <td className="border-b border-r border-border/50 px-2.5 py-1.5">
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
  <td className="border-b border-r border-border/50 px-2.5 py-1.5">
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
  <td className="border-b border-r border-border/50 px-2.5 py-1.5">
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
    className={props.selected ? "bg-secondary/25" : "bg-card hover:bg-secondary/35"}
  >
    <CrmCompanyNameCell
      company={props.company}
      selected={props.selected}
      onSelect={props.onSelectCompany}
    />
    <CrmIndustryTableCell industry={props.company.industry} />
    <CrmOwnerTableCell {...props} />
    <CrmAmountTableCell {...props} />
    <CrmStageTableCell {...props} />
    <td className="border-b border-r border-border/50 px-2.5 py-1.5 font-mono text-xs text-muted-foreground tabular-nums">
      {props.company.probability !== undefined ? `${props.company.probability}%` : "—"}
    </td>
    <td className="border-b border-border/50 px-2.5 py-1.5 font-mono text-xs text-muted-foreground tabular-nums">
      {props.company.nextFollowUp ?? "—"}
    </td>
  </tr>
);
