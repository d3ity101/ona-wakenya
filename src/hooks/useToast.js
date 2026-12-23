import { useState, useCallback } from 'react';

export function useToast(durationMs = 3000) {
  const [toast, setToast] = useState(null);
  const show = useCallback((msg, type = 'info') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), durationMs);
  }, [durationMs]);
  return { toast, show };
}