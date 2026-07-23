import { useCallback } from "react";
import { useSearchParams } from "react-router-dom";

/**
 * Helper to merge/patch URL search params without triggering render loops.
 * - Pass `null` or `""` to remove a key.
 * - Values equal to the default (provided in `defaults`) are stripped from the URL.
 * - No-op when the resulting param string is identical to the current one.
 */
export function useMergedSearchParams(defaults: Record<string, string> = {}) {
  const [searchParams, setSearchParams] = useSearchParams();

  const patch = useCallback(
    (updates: Record<string, string | null | undefined>) => {
      const next = new URLSearchParams(searchParams);
      for (const [key, rawValue] of Object.entries(updates)) {
        const value = rawValue ?? "";
        const isDefault = defaults[key] !== undefined && value === defaults[key];
        if (value === "" || isDefault) {
          next.delete(key);
        } else {
          next.set(key, value);
        }
      }
      const currentStr = searchParams.toString();
      const nextStr = next.toString();
      if (currentStr === nextStr) return;
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams, defaults]
  );

  return { searchParams, patch };
}
