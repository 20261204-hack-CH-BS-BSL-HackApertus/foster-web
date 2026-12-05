"use client";

import { useEffect, useRef, useState } from "react";
import { initialView, startReview, type Operation, type ReviewLocale, type View } from "./review-transport";
import type { Outcome } from "./review-event";

export type { Outcome, ReviewAction, ReviewEvent } from "./review-event";
export type { Connection, Issue, ReviewLocale } from "./review-transport";

export function useReview(caseId: string) {
  const [view, setView] = useState<View>(initialView);
  const controller = useRef<ReturnType<typeof startReview> | null>(null);
  useEffect(() => {
    const active = startReview(caseId, setView);
    controller.current = active;
    return () => { active.stop(); controller.current = null; };
  }, [caseId]);
  const write = (operation: Operation) => controller.current?.write(operation) ?? Promise.resolve(false);
  return {
    ...view,
    propose: (locale: ReviewLocale) => write({ locale }),
    steer: (note: string) => write({ action: { type: "steer", note } }),
    verify: (outcome: Outcome, note: string, proposalRevision: number) =>
      write({ action: { type: "verify", outcome, note, proposal_revision: proposalRevision } }),
    refresh: () => controller.current?.refresh(),
  };
}
