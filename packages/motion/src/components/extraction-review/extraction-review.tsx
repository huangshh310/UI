"use client";

/**
 * ExtractionReview：核对智能体从文档中抽取的字段、来源连线与纠错教训。
 */
import { useCallback, useId, useEffect, useMemo, useRef, useState } from "react";
import { useSyncExternalStore } from "react";
import { MotionConfig, useReducedMotion } from "motion/react";
import { cn } from "@matt-ui/utils";
import { ExrCasesCard } from "./extraction-review.cases.js";
import { ExrDetail } from "./extraction-review.detail.js";
import type { ExrSavePayload } from "./extraction-review.case-form.js";
import { ExrLinkLayer, useExrLink } from "./extraction-review.link.js";
import { ExrLogo } from "./extraction-review.parts.js";
import { ExrSourceMap } from "./extraction-review.source.js";
import { exrCss } from "./extraction-review.css.js";
import {
  EXR_DEFAULT_REASONS,
  exrFieldLogo,
  exrSourceName,
  type ExrFieldState,
} from "./extraction-review.model.js";
import type {
  ExtractionReviewProps,
  FailureCase,
  ReviewDoc,
  ReviewReason,
  ReviewModel,
} from "./extraction-review.types.js";
import {
  exrCard,
  exrLogo,
  exrMain,
  exrRoot,
  exrSide,
  exrTab,
  exrTabActive,
  exrTabBar,
  exrTabIdle,
  exrTabList,
} from "./extraction-review.variants.js";

const EXR_FILL_MS = 380;
const EMPTY_CASES: readonly FailureCase[] = [];
const EMPTY_STATES: Readonly<Record<string, ExrFieldState>> = {};

interface WorkspaceProps {
  doc: ReviewDoc;
  model: ReviewModel;
  initialField?: string;
  fieldStates: Readonly<Record<string, ExrFieldState>>;
  activeReasons: readonly ReviewReason[];
  checkField: (id: string) => void;
  saveCase: (id: string, payload: ExrSavePayload) => void;
}
function DocTabs({
  docs,
  activeDocId,
  selectDoc,
}: {
  docs: readonly ReviewDoc[];
  activeDocId: string;
  selectDoc: (id: string) => void;
}) {
  const uid = useId();
  return (
    <nav aria-label={"Documents " + uid} id={uid} className={exrTabBar}>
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
function useFieldSelection(doc: ReviewDoc, initialField?: string) {
  const motionPreference = useReducedMotion();
  const reduced = useSyncExternalStore(
    subscribeMotion,
    () => motionPreference,
    () => false,
  );
  const [progress, update] = useState(0);
  const fields = doc.fields;
  const total = fields.length;
  const [pick, setPick] = useState<string | null | undefined>(initialField);
  const filledCount = reduced ? total : Math.min(progress, total);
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
  const selectedFieldId =
    pick === undefined ? (fields[Math.max(0, filledCount - 1)]?.id ?? null) : pick;
  const index = fields.findIndex((f) => f.id === selectedFieldId);
  const selectedField = fields[index];
  const selectedRevealed = index >= 0 && index < filledCount;
  function selectField(id: string) {
    setPick(selectedFieldId === id ? null : id);
  }
  return { selectedFieldId, filledCount, selectedField, selectedRevealed, selectField };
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
  function focusField(id: string) {
    fieldButtonRefs.current.get(id)?.focus();
  }
  return { mainRef, outCardRef, detailRef, registerField, linkGeometry, focusField };
}
function Workspace({
  doc,
  model,
  initialField,
  fieldStates,
  activeReasons,
  checkField,
  saveCase,
}: WorkspaceProps) {
  const { selectedFieldId, filledCount, selectedField, selectedRevealed, selectField } =
    useFieldSelection(doc, initialField);
  const { mainRef, outCardRef, detailRef, registerField, linkGeometry, focusField } = useMapRefs(
    doc,
    selectedFieldId,
    filledCount,
  );
  return (
    <div ref={mainRef} className={exrMain}>
      <div className="min-w-0">
        <ExrSourceMap
          doc={doc}
          model={model}
          filledCount={filledCount}
          selectedId={selectedFieldId}
          fieldStates={fieldStates}
          onSelect={selectField}
          registerRef={registerField}
          outCardRef={outCardRef}
        />
      </div>
      <div className={exrSide}>
        <ExrDetail
          doc={doc}
          model={model}
          field={selectedField}
          revealed={selectedRevealed}
          state={selectedField ? fieldStates[selectedField.id] : undefined}
          reasons={activeReasons}
          onCheck={checkField}
          onSave={(id, payload) => {
            saveCase(id, payload);
            focusField(id);
          }}
          cardRef={detailRef}
        />
      </div>
      <ExrLinkLayer geometry={linkGeometry} docId={doc.id} />
    </div>
  );
}
function useCases(
  doc: ReviewDoc | undefined,
  cases: readonly FailureCase[],
  onSaveCase: ExtractionReviewProps["onSaveCase"],
) {
  const [reviews, setReviews] = useState<Record<string, Record<string, ExrFieldState>>>({});
  const [savedCases, setSavedCases] = useState<FailureCase[]>([]);
  const caseSeq = useRef(0);
  const freshIds = useMemo(() => new Set(savedCases.map((c) => c.id)), [savedCases]);
  const mergedCases = useMemo(() => {
    const seen = new Set<string>();
    const merged: FailureCase[] = [];
    for (const item of savedCases.concat(cases)) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      merged.push(item);
    }
    return merged;
  }, [savedCases, cases]);

  const fieldStates = doc && Object.hasOwn(reviews, doc.id) ? reviews[doc.id]! : EMPTY_STATES;
  function review(id: string, state: ExrFieldState) {
    if (doc) setReviews((prev) => ({ ...prev, [doc.id]: { ...fieldStates, [id]: state } }));
  }
  function checkField(id: string) {
    review(id, { status: "checked" });
  }
  function saveCase(fieldId: string, payload: ExrSavePayload) {
    if (!doc) return;
    const field = doc.fields.find((f) => f.id === fieldId);
    if (!field) return;
    const failureCase: FailureCase = {
      id: "exr-" + doc.id + "-" + fieldId + "-" + ++caseSeq.current,
      field: field.label,
      source: exrSourceName(field, doc),
      wrong: field.value,
      ...payload,
      logo: exrFieldLogo(field, doc),
    };
    setSavedCases((prev) => [failureCase, ...prev]);
    review(fieldId, { status: "wrong", right: payload.right });
    onSaveCase?.(failureCase, doc);
  }
  return { mergedCases, freshIds, fieldStates, checkField, saveCase };
}
export const ExtractionReview = ({
  docs,
  model,
  cases = EMPTY_CASES,
  reasons,
  onSaveCase,
  initialDoc,
  initialField,
  className,
  "aria-label": ariaLabel,
  ...props
}: ExtractionReviewProps) => {
  const uid = useId();
  const [key, selectDoc] = useState(initialDoc);
  const doc = docs.find((d) => d.id === key) ?? docs[0];
  const { mergedCases, freshIds, ...actions } = useCases(doc, cases, onSaveCase);
  const activeReasons = reasons?.length ? reasons : EXR_DEFAULT_REASONS;
  return (
    <MotionConfig reducedMotion="user">
      <section
        {...props}
        data-slot="extraction-review"
        aria-label={ariaLabel ?? "Extraction review " + uid}
        className={cn(exrRoot, className)}
      >
        <style>{exrCss}</style>
        {doc ? (
          <>
            <DocTabs docs={docs} activeDocId={doc.id} selectDoc={selectDoc} />
            <Workspace
              key={doc.id}
              doc={doc}
              model={model}
              initialField={key === initialDoc ? initialField : undefined}
              activeReasons={activeReasons}
              {...actions}
            />
            <ExrCasesCard cases={mergedCases} modelName={model.name} freshIds={freshIds} />
          </>
        ) : (
          <div className={cn(exrCard, "p-6 text-center text-xs text-muted-foreground")}>
            No documents to review yet.
          </div>
        )}
      </section>
    </MotionConfig>
  );
};

const subscribeMotion = () => () => {};
