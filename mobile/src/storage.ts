import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { createStore, type AppData, type QuizAttempt } from './store';

export type { AppData, PaperSubmission, QuizAttempt, UploadedFile } from './store';

const store = createStore(AsyncStorage);

export const update = store.update;
export const getCached = store.getCached;

/** React hook: current saved data, re-rendering whenever it changes. */
export function useAppData() {
  const [data, setData] = useState<AppData | null>(store.getCached());
  useEffect(() => {
    const off = store.subscribe(setData);
    store.load().then(setData);
    return off;
  }, []);
  return data;
}

export function useSaveAttempt() {
  return useCallback((a: QuizAttempt) => store.saveAttempt(a), []);
}
