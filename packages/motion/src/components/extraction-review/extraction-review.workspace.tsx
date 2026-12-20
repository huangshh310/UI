/**
 * ExtractionReview 的文档标签栏与主核对工作区。
 */
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import type { ExrSavePayload } from "./extraction-review.case-form.js";
import { ExrDetail } from "./extraction-review.detail.js";
import { ExrLinkLayer, useExrLink } from "./extraction-review.link.js";
import { exrFieldLogo, exrSourceName } from "./extraction-review.model.js";
import { ExrLogo } from "./extraction-review.parts.js";
import { ExrSourceMap } from "./extraction-review.source.js";
import type {
  ExtractionReviewLabels,
  FailureCase,
  ReviewDoc,
  ReviewField,
  ReviewModel,
  ReviewReason,
} from "./extraction-review.types.js";
import {
  exrLogo,
  exrMain,
  exrSide,
  exrTab,
  exrTabActive,
  exrTabBar,
  exrTabIdle,
  exrTabList,
} from "./extraction-review.variants.js";

const EXR_FILL_MS = 380;
const subscribeMotion = () => () => {};

export function DocTabs({
  docs,
  activeDocId,
  navLabel,
  selectDoc,
}: {
  docs: readonly ReviewDoc[];
  activeDocId: string;
  navLabel: string;
  selectDoc: (id: string) => void;
}) {
  const uid = useId();
  return (
    <nav
      data-slot="extraction-review-tabs"
      aria-label={`${navLabel} ${uid}`}
      id={uid}
      className={exrTabBar}
    >
      <ul className={exrTabList}>
        {docs.map((item) => {
          const current = item.id === activeDocId;
          return (
            <li key={item.id} className="shrink-0">
              <button
                type="button"
                className={cn(exrTab, current ? exrTabActive : exrTabIdle)}
                aria-current={current ? "true" : undefined}
                title={item.title}
                onClick={() => selectDoc(item.id)}
              >
                <ExrLogo logo={item.source?.logo} className={exrLogo} />
                <span className="min-w-0 truncate">{item.short ?? item.title}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function useRevealProgress(total: number) {
  const motionPreference = useReducedMotion();
  const reduced = useSyncExternalStore(
    subscribeMotion,
    () => motionPreference,
    () => false,
  );
  const [progress, update] = useState(0);
  useEffect(() => {
    if (reduced || !total) return;
    let count = 0;
    const timer = setInterval(() => {
      count++;
      update(count);
      if (count >= total) clearInterval(timer);
    }, EXR_FILL_MS);
    return () => clearInterval(timer);
  }, [total, reduced]);
  return reduced ? total : Math.min(progress, total);
}

function useFieldSelection({
  doc,
  controlledFieldId,
  defaultFieldId,
  onFieldChange,
}: {
  doc: ReviewDoc;
  controlledFieldId?: string | null;
  defaultFieldId?: string;
  onFieldChange?: (fieldId: string | null) => void;
}) {
  const fields = doc.fields;
  const filledCount = useRevealProgress(fields.length);
  const [pick, setPick] = useState<string | null | undefined>(defaultFieldId);
  const effectivePick = controlledFieldId !== undefined ? controlledFieldId : pick;
  const selectedFieldId =
    effectivePick === undefined
      ? (fields[Math.max(0, filledCount - 1)]?.id ?? null)
      : effectivePick;
  const index = fields.findIndex((f) => f.id === selectedFieldId);
  const selectField = (id: string) => {
    const next = selectedFieldId === id ? null : id;
    if (controlledFieldId === undefined) setPick(next);
    onFieldChange?.(next);
  };
  return {
    selectedFieldId,
    filledCount,
    selectedField: fields[index],
    selectedRevealed: index >= 0 && index < filledCount,
    selectField,
  };
}

function useMapRefs(doc: ReviewDoc, selectedId: string | null, filledCount: number) {
  const mainRef = useRef<HTMLDivElement>(null);
  const outCardRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const fieldButtonRefs = useRef(new Map<string, HTMLButtonElement>());

  const registerField = useCallback((fieldId: string, node: HTMLButtonElement | null) => {
    if (node) fieldButtonRefs.current.set(fieldId, node);
    else fieldButtonRefs.current.delete(fieldId);
  }, []);

  const linkGeometry = useExrLink({
    mainRef,
    outCardRef,
    detailRef,
    fieldRefs: fieldButtonRefs,
    selectedId,
    filledCount,
    fields: doc.fields,
  });

  return {
    mainRef,
    outCardRef,
    detailRef,
    registerField,
    linkGeometry,
    focusField: (id: string) => fieldButtonRefs.current.get(id)?.focus(),
  };
}

export interface WorkspaceProps {
  doc: ReviewDoc;
  model: ReviewModel;
  controlledFieldId?: string | null;
  defaultFieldId?: string;
  onFieldChange?: (fieldId: string | null) => void;
  activeReasons: readonly ReviewReason[];
  labels: ExtractionReviewLabels;
  onCheckField?: (field: ReviewField, doc: ReviewDoc) => void;
  onSaveCase?: (failureCase: FailureCase, doc: ReviewDoc) => void;
}

function buildFailureCase(
  doc: ReviewDoc,
  field: ReviewField,
  payload: ExrSavePayload,
  seq: number,
  defaultSourceName: string,
): FailureCase {
  return {
    id: `exr-${doc.id}-${field.id}-${seq}`,
    field: field.label,
    source: exrSourceName(field, doc, defaultSourceName),
    wrong: field.value,
    ...payload,
    logo: exrFieldLogo(field, doc),
  };
}

export function Workspace(props: WorkspaceProps) {
  const { doc, model, activeReasons, labels, onCheckField, onSaveCase } = props;
  const caseSeq = useRef(0);
  const sel = useFieldSelection(props);
  const { mainRef, outCardRef, detailRef, registerField, linkGeometry, focusField } = useMapRefs(
    doc,
    sel.selectedFieldId,
    sel.filledCount,
  );
  const handleSave = onSaveCase
    ? (field: ReviewField, payload: ExrSavePayload) => {
        onSaveCase(
          buildFailureCase(doc, field, payload, ++caseSeq.current, labels.defaultSourceName),
          doc,
        );
        focusField(field.id);
      }
    : undefined;

  return (
    <div ref={mainRef} data-slot="extraction-review-workspace" className={exrMain}>
      <div className="min-w-0">
        <ExrSourceMap
          doc={doc}
          model={model}
          filledCount={sel.filledCount}
          selectedId={sel.selectedFieldId}
          labels={labels}
          onSelect={sel.selectField}
          registerRef={registerField}
          outCardRef={outCardRef}
        />
      </div>
      <div className={exrSide}>
        <ExrDetail
          doc={doc}
          model={model}
          field={sel.selectedField}
          revealed={sel.selectedRevealed}
          reasons={activeReasons}
          labels={labels}
          onCheck={onCheckField ? (field) => onCheckField(field, doc) : undefined}
          onSave={handleSave}
          cardRef={detailRef}
        />
      </div>
      <ExrLinkLayer geometry={linkGeometry} docId={doc.id} />
    </div>
  );
}
