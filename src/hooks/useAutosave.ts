import { useEffect, useRef, useState } from 'react';
import type { Annotation, CanonicalImage } from '../types';
import { saveSession } from '../lib/storage';

const DEBOUNCE_MS = 500;

/** Debounced localStorage autosave. Returns true once a save attempt has failed
 * (e.g. quota exceeded) so the UI can warn the user to export manually. */
export function useAutosave(
  image: CanonicalImage | null,
  annotations: Annotation[],
): { quotaWarning: boolean } {
  const [quotaWarning, setQuotaWarning] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const disabledRef = useRef(false);

  useEffect(() => {
    if (!image || disabledRef.current) return;

    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      const ok = saveSession({ image, annotations });
      if (!ok) {
        disabledRef.current = true;
        setQuotaWarning(true);
      }
    }, DEBOUNCE_MS);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [image, annotations]);

  return { quotaWarning };
}
