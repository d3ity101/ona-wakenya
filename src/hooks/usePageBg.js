import { useEffect } from 'react';

/**
 * Sets the body className for the page background.
 * Usage: usePageBg('bg-candidates') at the top of a page component.
 * Cleans up on unmount so navigating between pages swaps backgrounds.
 */
export function usePageBg(variant) {
  useEffect(() => {
    document.body.classList.add('page-bg', variant);
    return () => {
      document.body.classList.remove('page-bg', variant);
    };
  }, [variant]);
}