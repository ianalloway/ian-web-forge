/**
 * The guided path for someone evaluating Ian for a role: three experiments
 * that show evaluation work end to end, then the hire-me page. Started by
 * any link with ?tour=eval (see TourBar), remembered for the browser tab.
 */
export type TourStep = {
  path: string;
  label: string;
  /** One thing to do on the page, so a two-minute visit lands. */
  try: string;
};

export const EVAL_TOUR: readonly TourStep[] = [
  {
    path: "/judge",
    label: "Audit an LLM judge",
    try: "Raise position bias and watch the leaderboard drift from the truth, then see which audit catches it.",
  },
  {
    path: "/calibration",
    label: "Check calibration",
    try: "Push confidence past 2 and read the ECE, then fit a temperature and watch the curve return to the diagonal.",
  },
  {
    path: "/kelly",
    label: "Turn probabilities into decisions",
    try: "Give yourself a few points of edge and compare the half- and full-Kelly stakes.",
  },
  {
    path: "/hireme",
    label: "Work together",
    try: "That's the tour: judge audits, calibration and decision tools are the work I do. Here's how to hire me.",
  },
];

export const TOUR_PARAM = "tour";
export const TOUR_ID = "eval";
export const TOUR_STORAGE_KEY = "ia-tour";
export const TOUR_START = `${EVAL_TOUR[0].path}?${TOUR_PARAM}=${TOUR_ID}`;

export function tourStepIndex(path: string): number {
  return EVAL_TOUR.findIndex((s) => s.path === path);
}
