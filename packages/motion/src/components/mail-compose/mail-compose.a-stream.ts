import type { MailContact, MailSegment } from "./mail-compose.types.js";

export function countMailStreamUnits(
  subject: string,
  lines: readonly (readonly MailSegment[])[],
): number {
  let total = subject.length;
  for (const line of lines) {
    if (line.length === 0) {
      total += 1;
      continue;
    }
    for (const seg of line) {
      total += typeof seg === "string" ? seg.length : 1;
    }
  }
  return total;
}

function sliceLineByBudget(
  line: readonly MailSegment[],
  budget: number,
): { segments: MailSegment[]; consumed: number } {
  if (line.length === 0) return { segments: [], consumed: 1 };
  const segments: MailSegment[] = [];
  let left = budget;
  let consumed = 0;
  for (const seg of line) {
    if (left <= 0) break;
    if (typeof seg === "string") {
      const take = Math.min(seg.length, left);
      if (take > 0) segments.push(seg.slice(0, take));
      left -= take;
      consumed += take;
    } else {
      segments.push(seg);
      left -= 1;
      consumed += 1;
    }
  }
  return { segments, consumed };
}

export function sliceMailStream(
  subject: string,
  lines: readonly (readonly MailSegment[])[],
  shown: number,
) {
  const streamedSubject = subject.slice(0, Math.min(subject.length, shown));
  const cursorInSubject = shown < subject.length;
  let remaining = Math.max(0, shown - subject.length);
  const streamedLines: MailSegment[][] = [];
  let cursorLineIndex = -1;
  for (const line of lines) {
    if (remaining <= 0) break;
    const sliced = sliceLineByBudget(line, remaining);
    streamedLines.push(sliced.segments);
    cursorLineIndex = streamedLines.length - 1;
    remaining -= sliced.consumed;
  }
  return { streamedSubject, cursorInSubject, streamedLines, cursorLineIndex };
}

function isSimpleEmail(token: string): boolean {
  if (token.length < 5 || token.length > 120 || /\s/.test(token)) return false;
  const at = token.indexOf("@");
  if (at <= 0 || at !== token.lastIndexOf("@")) return false;
  const domain = token.slice(at + 1);
  const dot = domain.lastIndexOf(".");
  return dot > 0 && dot < domain.length - 1;
}

export function parseCustomEmails(raw: string): MailContact[] {
  const parts = raw
    .split(/[,，;；]+/)
    .map((item) => item.trim())
    .filter(Boolean);
  const seen = new Set<string>();
  const out: MailContact[] = [];
  for (const part of parts) {
    if (!isSimpleEmail(part)) continue;
    const lower = part.toLowerCase();
    if (seen.has(lower)) continue;
    seen.add(lower);
    const local = part.slice(0, part.indexOf("@"));
    out.push({ id: `custom-${lower}`, name: local, email: lower });
  }
  return out;
}
