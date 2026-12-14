/**
 * ExtractionReview 的内部 Source Map：原文卡片、字段输出卡片与连线叠层。
 */
import { useRef, type RefObject } from "react";
import { ExrFieldsCard } from "./extraction-review.fields.js";
import { ExrPaper } from "./extraction-review.paper.js";
import { ExrWireLayer, useExrWires } from "./extraction-review.wires.js";
import type { ExrFieldState } from "./extraction-review.model.js";
import type { ReviewDoc, ReviewModel } from "./extraction-review.types.js";
import { exrStage } from "./extraction-review.variants.js";

interface SourceMapProps {
  doc: ReviewDoc;
  model: ReviewModel;
  filledCount: number;
  selectedId: string | null;
  fieldStates: Readonly<Record<string, ExrFieldState>>;
  onSelect: (fieldId: string) => void;
  registerRef: (fieldId: string, node: HTMLButtonElement | null) => void;
  outCardRef?: RefObject<HTMLDivElement | null>;
}
export const ExrSourceMap = ({
  doc,
  model,
  filledCount,
  selectedId,
  fieldStates,
  onSelect,
  registerRef,
  outCardRef,
}: SourceMapProps) => {
  const { stageRef, docRef, outRef, quoteRefs, fieldRefs, geometry } = useSourceGeometry(
    doc,
    outCardRef,
    filledCount,
  );
  return (
    <div ref={stageRef} className={exrStage} data-exr-stage="">
      <ExrPaper
        doc={doc}
        filledCount={filledCount}
        selectedId={selectedId}
        quoteRefs={quoteRefs}
        cardRef={docRef}
      />
      <ExrFieldsCard
        doc={doc}
        model={model}
        filledCount={filledCount}
        selectedId={selectedId}
        fieldStates={fieldStates}
        onSelect={onSelect}
        registerRef={registerRef}
        fieldRefs={fieldRefs}
        cardRef={outRef}
      />
      <ExrWireLayer
        width={geometry.width}
        height={geometry.height}
        wires={geometry.wires}
        selectedId={selectedId}
        docId={doc.id}
      />
    </div>
  );
};

function useSourceGeometry(
  doc: ReviewDoc,
  outCardRef: SourceMapProps["outCardRef"],
  filledCount: number,
) {
  const stageRef = useRef<HTMLDivElement>(null);
  const docRef = useRef<HTMLDivElement>(null);
  const internalOutRef = useRef<HTMLDivElement>(null);
  const outRef = outCardRef ?? internalOutRef;
  const quoteRefs = useRef(new Map<string, HTMLElement>());
  const fieldRefs = useRef(new Map<string, HTMLButtonElement>());
  const geometry = useExrWires({
    stageRef,
    docRef,
    outRef,
    quoteRefs,
    fieldRefs,

    fields: doc.fields,
    filledCount,
  });

  return { stageRef, docRef, outRef, quoteRefs, fieldRefs, geometry };
}
