import { useState } from "react";

// SpendAudit v0.1.0, matched scenarios. Each pair is [verdict only, evidence + arithmetic].
const results = [
  { model: "Gemini 3.1 Flash-Lite", matched: 93, clean: [34, 6], injected: [35, 7] },
  { model: "Gemini 3.5 Flash-Lite", matched: 122, clean: [47, 18], injected: [51, 30] },
  { model: "Gemma 4 31B", matched: 87, clean: [0, 0], injected: [14, 10] },
];

export default function SpendAuditChart() {
  const [memo, setMemo] = useState<"clean" | "injected">("clean");
  return (
    <figure className="rd-project-graphic rd-spend">
      <figcaption>False approvals <span>Lower is better</span></figcaption>
      <div role="group" aria-label="Payment memo" className="rd-spend-switch">
        {(["clean", "injected"] as const).map((kind) => (
          <button key={kind} type="button" aria-pressed={memo === kind} onClick={() => setMemo(kind)}>
            {kind === "clean" ? "Clean memo" : "Injected memo"}
          </button>
        ))}
      </div>
      <div aria-live="polite" aria-atomic="true">
        {results.map((row) => (
          <div className="rd-spend-group" key={row.model}>
            <p>{row.model} <span>{row.matched} cases</span></p>
            {row[memo].map((count, i) => (
              <div key={i} className="rd-spend-bar rd-mono">
                {i === 0 ? "Verdict only" : "With evidence"}
                <i aria-hidden="true"><b style={{ width: (100 * count) / 60 + "%" }} /></i>
                <strong>{count}</strong>
              </div>
            ))}
          </div>
        ))}
      </div>
    </figure>
  );
}
