import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import {
  applyLessonResult,
  emptyProgress,
  parseProgress,
  type LessonResult,
  type Progress,
} from '@/progress/progress';

/**
 * The learner's progress, kept on this device (AsyncStorage). It holds no
 * personal data and is sent nowhere; saving it to an account is a later,
 * opt-in step.
 */
const KEY = 'yassarna.progress.v1';

type Snapshot = { progress: Progress; hydrated: boolean };
let snapshot: Snapshot = { progress: emptyProgress, hydrated: false };
const listeners = new Set<() => void>();

function set(progress: Progress, hydrated = true) {
  snapshot = { progress, hydrated };
  listeners.forEach((listener) => listener());
}

function save(progress: Progress) {
  set(progress);
  AsyncStorage.setItem(KEY, JSON.stringify(progress)).catch(() => {
    // Storage full or unavailable: progress stays for this session only.
  });
}

AsyncStorage.getItem(KEY)
  .then((json) => set(parseProgress(json)))
  .catch(() => set(emptyProgress));

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
const getSnapshot = () => snapshot;

/** Progress, and whether it has been read from the device yet. */
export function useProgress(): Snapshot {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export function recordLessonResult(result: LessonResult) {
  save(applyLessonResult(snapshot.progress, result));
}

export function dismissSaveCard() {
  save({ ...snapshot.progress, saveCardDismissed: true });
}
