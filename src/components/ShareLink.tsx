import { useEffect, useState } from "react";

/**
 * "copy link" for experiment headers. Pages that keep their setup in the URL
 * (see src/lib/urlState.ts) can be shared exactly as the visitor left them.
 */
export default function ShareLink() {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const t = setTimeout(() => setState("idle"), 1600);
    return () => clearTimeout(t);
  }, [state]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setState("copied");
    } catch {
      setState("failed");
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      className="text-xs text-primary/60 hover:text-primary border border-primary/25 hover:border-primary/60 px-2 py-0.5 transition-colors"
      title="Copy a link to this page with the current settings"
    >
      <span aria-live="polite">
        {state === "copied" ? "link copied" : state === "failed" ? "copy failed" : "copy link"}
      </span>
    </button>
  );
}
