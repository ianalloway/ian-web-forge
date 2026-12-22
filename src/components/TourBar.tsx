import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { EVAL_TOUR, TOUR_ID, TOUR_PARAM, TOUR_STORAGE_KEY, tourStepIndex } from "@/lib/tour";

function readActive(): boolean {
  try {
    return window.sessionStorage.getItem(TOUR_STORAGE_KEY) === TOUR_ID;
  } catch {
    return false;
  }
}

function startsTour(): boolean {
  return new URLSearchParams(window.location.search).get(TOUR_PARAM) === TOUR_ID;
}

function writeActive(active: boolean) {
  try {
    if (active) window.sessionStorage.setItem(TOUR_STORAGE_KEY, TOUR_ID);
    else window.sessionStorage.removeItem(TOUR_STORAGE_KEY);
  } catch {
    // Storage can be unavailable (private mode); the tour then lasts one page.
  }
}

/**
 * Bottom bar for the guided evaluation tour (src/lib/tour.ts). A ?tour=eval
 * link starts it; it then follows the visitor through the tour's pages for
 * the rest of the tab, and is hidden on pages outside the tour.
 */
export default function TourBar({ path }: { path: string }) {
  // App.tsx keys the bar by path, so each route mounts its own and reads afresh.
  const [active, setActive] = useState(
    () => typeof window !== "undefined" && (startsTour() || readActive()),
  );

  useEffect(() => {
    if (!startsTour()) return;
    writeActive(true);
    // The flag now lives in the tab, so keep shared URLs clean.
    const url = new URL(window.location.href);
    url.searchParams.delete(TOUR_PARAM);
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
  }, []);

  const index = tourStepIndex(path);
  if (!active || index < 0) return null;

  const step = EVAL_TOUR[index];
  const next = EVAL_TOUR[index + 1];
  const exit = () => {
    writeActive(false);
    setActive(false);
  };

  return (
    <>
      {/* Reserve the bar's height so it never covers the end of the page. */}
      <div aria-hidden="true" className="h-28 sm:h-20" />
      <aside
        aria-label="Guided tour"
        className="tour-bar fixed inset-x-0 bottom-0 z-50 border-t border-primary/50 bg-background/95 backdrop-blur font-mono text-primary"
      >
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
          <p className="text-xs text-primary/70 whitespace-nowrap">
            TOUR {index + 1}/{EVAL_TOUR.length} · {step.label.toUpperCase()}
          </p>
          <p className="text-xs sm:text-sm flex-1 text-primary/90">{step.try}</p>
          <div className="flex gap-2 text-xs shrink-0">
            {next ? (
              <Link
                to={next.path}
                className="bg-primary text-primary-foreground px-3 py-1.5 hover:bg-primary/85 transition-colors"
              >
                next: {next.label.toLowerCase()} →
              </Link>
            ) : null}
            <button
              type="button"
              onClick={exit}
              className="border border-primary/40 hover:border-primary px-3 py-1.5 transition-colors"
            >
              {next ? "exit tour" : "done"}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
