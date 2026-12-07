/**
 * Getting the original into the cache before it is needed.
 *
 * Walking up to a work swaps the wall-sized copy for the full-resolution
 * original. That swap is a fresh download, and on anything short of a fast
 * connection it does not land until seconds after the camera has stopped —
 * so you arrive in front of the painting looking at the 1000px copy scaled
 * up, and it sharpens later. The zoom reads as losing quality, which is
 * the opposite of what walking up to something should do.
 *
 * So the original is fetched before the click: on hover or keyboard focus,
 * which is a second or two of warning, and otherwise quietly once the room
 * has settled.
 */
const asked = new Set<string>();

/** Pulls one original into the browser cache. Safe to call repeatedly. */
export function warm(src: string, priority: 'high' | 'low' = 'high') {
  if (!src || asked.has(src)) return;
  asked.add(src);
  const image = new Image();
  // Not every engine has it, and it is only ever a hint.
  (image as HTMLImageElement & { fetchPriority?: string }).fetchPriority = priority;
  image.decoding = 'async';
  image.src = src;
}

/**
 * True when the visitor is on a connection, or a data plan, where silently
 * pulling several megabytes of painting would be a rude thing to do. The
 * hover prefetch still runs: that one they asked for.
 */
function frugal(): boolean {
  const link = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;
  if (!link) return false;
  if (link.saveData) return true;
  return link.effectiveType === 'slow-2g' || link.effectiveType === '2g' || link.effectiveType === '3g';
}

/**
 * Once the room is up and nothing is competing for the network, fetch the
 * originals in the background at low priority, so any work is sharp the
 * moment it is walked up to. Returns a function that stops it.
 */
export function warmAllWhenIdle(sources: string[]): () => void {
  let stopped = false;
  const idle =
    window.requestIdleCallback ??
    ((fn: () => void) => window.setTimeout(fn, 1400));

  const start = () => {
    if (stopped || frugal()) return;
    let i = 0;
    // One at a time, each waiting for an idle moment, so this never
    // competes with the room itself or with a work being walked up to.
    const next = () => {
      if (stopped || i >= sources.length) return;
      warm(sources[i], 'low');
      i += 1;
      idle(next as never);
    };
    next();
  };

  const timer = window.setTimeout(start, 2500);
  return () => {
    stopped = true;
    window.clearTimeout(timer);
  };
}
