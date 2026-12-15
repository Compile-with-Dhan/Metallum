export function createTimeoutFetch(timeoutMs: number): typeof fetch {
  return async function fetchWithTimeout(
    input: RequestInfo | URL,
    init?: RequestInit
  ): Promise<Response> {
    const timeoutController = new AbortController();
    const timerId = setTimeout(() => {
      timeoutController.abort();
    }, timeoutMs);

    const upstreamSignal = init?.signal;
    let combinedSignal: AbortSignal = timeoutController.signal;
    let onUpstreamAbort: (() => void) | null = null;

    if (upstreamSignal) {
      if (upstreamSignal.aborted) {
        clearTimeout(timerId);
        timeoutController.abort();
      } else if (typeof AbortSignal.any === "function") {
        combinedSignal = AbortSignal.any([
          upstreamSignal,
          timeoutController.signal,
        ]);
      } else {
        onUpstreamAbort = () => timeoutController.abort();
        upstreamSignal.addEventListener("abort", onUpstreamAbort, {
          once: true,
        });
      }
    }

    try {
      return await fetch(input, {
        ...init,
        signal: combinedSignal,
      });
    } finally {
      clearTimeout(timerId);
      if (upstreamSignal && onUpstreamAbort) {
        upstreamSignal.removeEventListener("abort", onUpstreamAbort);
      }
    }
  };
}
