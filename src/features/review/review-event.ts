export type Outcome = "accepted" | "needs_revision";

export type ReviewAction =
  | { type: "propose"; disposition: "pay" | "not_pay"; evidence: string }
  | { type: "steer"; note: string }
  | { type: "verify"; proposal_revision: number; outcome: Outcome; note: string };

export interface ReviewEvent {
  event_id: string;
  revision: number;
  recorded_at_ms: number;
  actor: "agent" | "operator";
  action: ReviewAction;
}

const utf8 = new TextEncoder();

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function validInteger(value: unknown, minimum: number, maximum: number): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= minimum && value <= maximum;
}

function validText(value: unknown, required: boolean): value is string {
  if (typeof value !== "string" || value.length > 4096 || (required && !value.trim())) return false;
  // The Rust service permits tab, CR and LF, and limits UTF-8 bytes.
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/.test(value)) return false;
  return utf8.encode(value).byteLength <= 4096;
}

function validAction(action: unknown, revision: number): action is ReviewAction {
  if (!record(action)) return false;
  switch (action.type) {
    case "propose":
      return Object.keys(action).length === 3
        && (action.disposition === "pay" || action.disposition === "not_pay")
        && validText(action.evidence, true);
    case "steer":
      return Object.keys(action).length === 2 && validText(action.note, true);
    case "verify":
      return Object.keys(action).length === 4
        && validInteger(action.proposal_revision, 1, revision - 1)
        && (action.outcome === "accepted" || action.outcome === "needs_revision")
        && validText(action.note, false);
    default:
      return false;
  }
}

export function isReviewEvent(value: unknown): value is ReviewEvent {
  if (!record(value) || Object.keys(value).length !== 5) return false;
  const id = value.event_id;
  if (typeof id !== "string" || !id || id.length > 128 || utf8.encode(id).length > 128
    || /[\s\u0000-\u001f\u007f-\u009f]/.test(id)) return false;
  return (value.actor === "agent" || value.actor === "operator")
    && validInteger(value.revision, 1, 512)
    && validInteger(value.recorded_at_ms, 0, 8_640_000_000_000_000)
    && validAction(value.action, value.revision);
}
