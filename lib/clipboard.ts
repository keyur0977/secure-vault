const CLEAR_AFTER_MS = 30_000; // 30 seconds

let clearTimer: ReturnType<typeof setTimeout> | null = null;

/**
 * Copy text to clipboard, then overwrite it after CLEAR_AFTER_MS.
 * Returns a cancel function to clear sooner.
 */
export function copyWithAutoClear(
  text: string,
  onCleared?: () => void
): Promise<() => void> {
  return navigator.clipboard.writeText(text).then(() => {
    if (clearTimer) clearTimeout(clearTimer);

    clearTimer = setTimeout(() => {
      navigator.clipboard.writeText("").catch(() => {});
      clearTimer = null;
      onCleared?.();
    }, CLEAR_AFTER_MS);

    return () => {
      if (clearTimer) {
        clearTimeout(clearTimer);
        clearTimer = null;
      }
      navigator.clipboard.writeText("").catch(() => {});
      onCleared?.();
    };
  });
}

export const CLIPBOARD_CLEAR_SECONDS = CLEAR_AFTER_MS / 1000;
