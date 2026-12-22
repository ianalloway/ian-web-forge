import { useEffect, useState, type Dispatch, type SetStateAction } from "react";

/**
 * Keeps a piece of page state in the query string so a setup can be shared:
 * /scoreline?home=1.8&away=0.9 opens with those values.
 *
 * - The URL is read once, on mount. Anything missing, malformed or out of
 *   range falls back to the default, so a hand-edited link cannot break a page.
 * - Updates use history.replaceState (debounced), so dragging a slider does
 *   not add a history entry per tick, and React Router's own state is kept.
 * - A value equal to its default is left out of the URL, keeping links short.
 */
export type UrlCodec<T> = {
  parse: (raw: string) => T | undefined;
  format: (value: T) => string;
};

/** A finite number clamped to [min, max], written with at most `decimals` decimals. */
export function numberParam(min: number, max: number, decimals = 3): UrlCodec<number> {
  return {
    parse: (raw) => {
      if (raw.trim() === "") return undefined;
      const n = Number(raw);
      if (!Number.isFinite(n)) return undefined;
      return Math.min(max, Math.max(min, n));
    },
    format: (n) => String(Number(n.toFixed(decimals))),
  };
}

/** One of a fixed set of strings. */
export function enumParam<T extends string>(values: readonly T[]): UrlCodec<T> {
  return {
    parse: (raw) => (values as readonly string[]).includes(raw) ? (raw as T) : undefined,
    format: (v) => v,
  };
}

/** Free text, capped in length. */
export function textParam(maxLength = 32): UrlCodec<string> {
  return {
    parse: (raw) => (raw.length > 0 && raw.length <= maxLength ? raw : undefined),
    format: (v) => v,
  };
}

export function readParam<T>(search: string, key: string, codec: UrlCodec<T>): T | undefined {
  const raw = new URLSearchParams(search).get(key);
  return raw === null ? undefined : codec.parse(raw);
}

/** Returns `search` with `key` set to `value`, or removed when it equals the default. */
export function writeParam<T>(search: string, key: string, value: T, fallback: T, codec: UrlCodec<T>): string {
  const params = new URLSearchParams(search);
  const formatted = codec.format(value);
  if (formatted === codec.format(fallback)) params.delete(key);
  else params.set(key, formatted);
  const next = params.toString();
  return next ? `?${next}` : "";
}

const pending = new Map<string, () => void>();
let flushTimer: ReturnType<typeof setTimeout> | undefined;

function scheduleWrite(key: string, write: () => void) {
  pending.set(key, write);
  clearTimeout(flushTimer);
  flushTimer = setTimeout(() => {
    const writes = [...pending.values()];
    pending.clear();
    writes.forEach((w) => w());
  }, 250);
}

export function useUrlState<T>(key: string, fallback: T, codec: UrlCodec<T>): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() =>
    typeof window === "undefined" ? fallback : (readParam(window.location.search, key, codec) ?? fallback),
  );

  useEffect(() => {
    // The write is delayed, so remember which page it belongs to: if the
    // visitor navigates away first, it must not land on the next page's URL.
    const page = window.location.pathname;
    scheduleWrite(key, () => {
      const { pathname, search, hash } = window.location;
      if (pathname !== page) return;
      const next = writeParam(search, key, value, fallback, codec);
      if (next !== search) window.history.replaceState(window.history.state, "", pathname + next + hash);
    });
    // fallback and codec are constants at every call site.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, value]);

  return [value, setValue];
}
