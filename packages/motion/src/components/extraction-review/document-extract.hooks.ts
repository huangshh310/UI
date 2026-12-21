/**
 * DocumentExtractionReview 的状态管理、命令式句柄与 SVG 连线几何测量 Hook。
 */
import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
  type RefObject,
} from "react";
import {
  buildDeElbowPath,
  findDeChoice,
  type ComputedDocumentExtractModel,
  type DeWireTarget,
  type DeWireTone,
} from "./document-extract.model.js";
import type {
  DocumentExtractChoicesMap,
  DocumentExtractData,
  DocumentExtractDecision,
  DocumentExtractHandle,
  DocumentExtractionReviewProps,
} from "./document-extract.types.js";

const EMPTY_CHOICES: DocumentExtractChoicesMap = {};

export interface DeWireGeometry {
  width: number;
  height: number;
  d: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  tone: DeWireTone;
}

export interface DocumentExtractController {
  choices: DocumentExtractChoicesMap;
  pointedId: string | null;
  decision: DocumentExtractDecision;
  choose: (fieldId: string, choiceId: string) => void;
  point: (fieldId: string | null) => void;
  approve: (canApprove: boolean) => boolean;
  reject: () => void;
  reset: () => void;
}

interface RawDeState<TSource> {
  props: DocumentExtractionReviewProps<TSource>;
  data: DocumentExtractData | undefined;
  decision: DocumentExtractDecision;
  choicesRef: RefObject<DocumentExtractChoicesMap>;
  setInnerChoices: (value: DocumentExtractChoicesMap) => void;
  setInnerPointed: (value: string | null) => void;
  setInnerDecision: (value: DocumentExtractDecision) => void;
}

function useDocumentExtractActions<TSource>(state: RawDeState<TSource>) {
  const { props, data, decision, choicesRef, setInnerChoices, setInnerPointed, setInnerDecision } =
    state;

  const choose = useCallback(
    (fieldId: string, choiceId: string) => {
      const field = data?.fields.find((item) => item.id === fieldId);
      const choice = field ? findDeChoice(field, choiceId) : undefined;
      if (!choice) return;
      const next: DocumentExtractChoicesMap = { ...choicesRef.current, [fieldId]: choiceId };
      choicesRef.current = next;
      if (props.choices === undefined) setInnerChoices(next);
      props.onChoose?.(fieldId, choice, next);
    },
    [choicesRef, data, props, setInnerChoices],
  );

  const point = useCallback(
    (fieldId: string | null) => {
      if (props.pointedId === undefined) setInnerPointed(fieldId);
      props.onPointChange?.(fieldId);
    },
    [props, setInnerPointed],
  );

  const approve = useCallback(
    (canApprove: boolean) => {
      if (!canApprove) return false;
      if (props.decision === undefined) setInnerDecision("approved");
      props.onApprove?.(choicesRef.current);
      return true;
    },
    [choicesRef, props, setInnerDecision],
  );

  const reject = useCallback(() => {
    if (decision !== "pending") return;
    if (props.decision === undefined) setInnerDecision("rejected");
    props.onReject?.(choicesRef.current);
  }, [choicesRef, decision, props, setInnerDecision]);

  const reset = useCallback(() => {
    const initial = props.defaultChoices ?? EMPTY_CHOICES;
    choicesRef.current = initial;
    if (props.choices === undefined) setInnerChoices(initial);
    if (props.pointedId === undefined) setInnerPointed(props.defaultPointedId ?? null);
    if (props.decision === undefined) setInnerDecision(props.defaultDecision ?? "pending");
  }, [choicesRef, props, setInnerChoices, setInnerDecision, setInnerPointed]);

  return { choose, point, approve, reject, reset };
}

export function useDocumentExtractState<TSource>(
  props: DocumentExtractionReviewProps<TSource>,
  data: DocumentExtractData | undefined,
): DocumentExtractController {
  const [innerChoices, setInnerChoices] = useState<DocumentExtractChoicesMap>(
    props.defaultChoices ?? EMPTY_CHOICES,
  );
  const [innerPointed, setInnerPointed] = useState<string | null>(props.defaultPointedId ?? null);
  const [innerDecision, setInnerDecision] = useState<DocumentExtractDecision>(
    props.defaultDecision ?? "pending",
  );

  const choices = props.choices ?? innerChoices;
  const pointedId = props.pointedId !== undefined ? props.pointedId : innerPointed;
  const decision = props.decision ?? innerDecision;
  const choicesRef = useRef<DocumentExtractChoicesMap>(choices);

  useEffect(() => {
    choicesRef.current = choices;
  }, [choices]);

  const actions = useDocumentExtractActions({
    props,
    data,
    decision,
    choicesRef,
    setInnerChoices,
    setInnerPointed,
    setInnerDecision,
  });

  return { choices, pointedId, decision, ...actions };
}

export function useDocumentExtractHandle(
  handleRef: Ref<DocumentExtractHandle | null> | undefined,
  controller: DocumentExtractController,
  model: ComputedDocumentExtractModel | null,
) {
  useImperativeHandle(
    handleRef,
    () => ({
      point: (fieldId) => controller.point(fieldId),
      choose: (fieldId, choiceId) => controller.choose(fieldId, choiceId),
      approve: () => controller.approve(model?.canApprove ?? false),
      reset: () => controller.reset(),
    }),
    [controller, model],
  );
}

interface WireMeasureRefs {
  rootRef: RefObject<HTMLElement | null>;
  trayRef: RefObject<HTMLDivElement | null>;
  panelRef: RefObject<HTMLDivElement | null>;
  boxRefs: RefObject<Map<string, HTMLElement>>;
  rowRefs: RefObject<Map<string, HTMLElement>>;
  checkCardRef: RefObject<HTMLDivElement | null>;
}

function resolveTargetElements(refs: WireMeasureRefs, target: DeWireTarget) {
  const boxEl = refs.boxRefs.current.get(target.fieldId) ?? null;
  const targetEl =
    target.targetKind === "row"
      ? (refs.rowRefs.current.get(target.fieldId) ?? null)
      : refs.checkCardRef.current;
  return { boxEl, targetEl };
}

function resolveGutterMidX(
  refs: WireMeasureRefs,
  rootLeft: number,
  x1: number,
  x2: number,
): number {
  const trayEl = refs.trayRef.current;
  const panelEl = refs.panelRef.current;
  const trayRight = trayEl ? trayEl.getBoundingClientRect().right - rootLeft : x1 + 16;
  const panelLeft = panelEl ? panelEl.getBoundingClientRect().left - rootLeft : x2 - 12;
  return Math.max(x1 + 10, Math.min(x2 - 10, (trayRight + panelLeft) / 2));
}

function measureDeWire(refs: WireMeasureRefs, target: DeWireTarget | null): DeWireGeometry | null {
  const root = refs.rootRef.current;
  if (!root || !target) return null;
  const { boxEl, targetEl } = resolveTargetElements(refs, target);
  if (!boxEl || !targetEl) return null;

  const rootRect = root.getBoundingClientRect();
  const boxRect = boxEl.getBoundingClientRect();
  const targetRect = targetEl.getBoundingClientRect();
  if (rootRect.width === 0 || targetRect.left - boxRect.right < 16) return null;

  const x1 = boxRect.right - rootRect.left;
  const y1 = boxRect.top + boxRect.height / 2 - rootRect.top;
  const x2 = targetRect.left - rootRect.left - 3;
  const y2 =
    target.targetKind === "check"
      ? targetRect.top - rootRect.top + Math.min(24, targetRect.height / 2)
      : targetRect.top + targetRect.height / 2 - rootRect.top;
  const midX = resolveGutterMidX(refs, rootRect.left, x1, x2);

  return {
    width: rootRect.width,
    height: rootRect.height,
    d: buildDeElbowPath(x1, y1, x2, y2, midX),
    x1,
    y1,
    x2,
    y2,
    tone: target.tone,
  };
}

function sameWireGeometry(a: DeWireGeometry | null, b: DeWireGeometry | null): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  return a.width === b.width && a.height === b.height && a.d === b.d && a.tone === b.tone;
}

export function useDeElbowWire(
  refs: WireMeasureRefs,
  target: DeWireTarget | null,
): DeWireGeometry | null {
  const [wire, setWire] = useState<DeWireGeometry | null>(null);

  useEffect(() => {
    let alive = true;
    const update = () => {
      if (!alive) return;
      const next = measureDeWire(refs, target);
      setWire((prev) => (sameWireGeometry(prev, next) ? prev : next));
    };

    const raf = requestAnimationFrame(update);
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    if (refs.rootRef.current) observer?.observe(refs.rootRef.current);
    if (refs.trayRef.current) observer?.observe(refs.trayRef.current);
    if (refs.panelRef.current) observer?.observe(refs.panelRef.current);
    void document.fonts?.ready.then(update);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      observer?.disconnect();
    };
  }, [refs, target]);

  return wire;
}
