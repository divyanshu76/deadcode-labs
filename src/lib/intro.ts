"use client";

import { useSyncExternalStore } from "react";
import { INTRO_SEEN_KEY } from "./intro-script";

/**
 * The page intro, driven by what has actually loaded. Tasks are reported by
 * the code that owns them; the preloader reads the progress, and the hero and
 * navigation wait for `finished` before making their entrance.
 */
export type IntroTask = "fonts" | "page" | "scene-code" | "scene-frame";

/** Relative cost of each task, used to weigh the progress indicator. */
const WEIGHT: Record<IntroTask, number> = { fonts: 1, page: 1, "scene-code": 2, "scene-frame": 1.5 };

const completed = new Set<IntroTask>();
const listeners = new Set<() => void>();
let finished: boolean | null = null;

const emit = () => listeners.forEach((listener) => listener());

export function subscribeIntro(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function completeIntroTask(task: IntroTask) {
  if (completed.has(task)) return;
  completed.add(task);
  emit();
}

/** Share of the given tasks that have really completed, 0 to 1. */
export function introProgress(tasks: readonly IntroTask[]) {
  const total = tasks.reduce((sum, task) => sum + WEIGHT[task], 0);
  const done = tasks.reduce((sum, task) => sum + (completed.has(task) ? WEIGHT[task] : 0), 0);
  return total === 0 ? 1 : done / total;
}

export const introSkipped = () => document.documentElement.dataset.intro === "skip";

function isFinished() {
  finished ??= introSkipped();
  return finished;
}

export function finishIntro() {
  if (finished) return;
  finished = true;
  try {
    sessionStorage.setItem(INTRO_SEEN_KEY, "true");
  } catch {
    /* storage unavailable: the intro simply plays again next time */
  }
  emit();
}

/** True once the page may animate in. False on the server and during hydration. */
export function useIntroFinished() {
  return useSyncExternalStore(subscribeIntro, isFinished, () => false);
}
