import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import Newsletter from "@/components/Newsletter";
import ForecastLedger, { ForecastDock } from "@/components/home/ForecastLedger";
import Receipt from "@/components/home/Receipt";
import ScrambleText from "@/components/home/ScrambleText";
import SpendAuditChart from "@/components/home/SpendAuditChart";
import SignalField from "@/components/home/SignalField";
import { useForecasts, type Forecasts } from "@/features/forecast/useForecasts";
import "@/features/forecast/home.css";
import { DEFAULT_MATCHUP, PRESETS, THRESHOLDS, runAudit } from "@/features/judge/audit";
import { EXPERIMENTS } from "@/lib/experiments";
import { TOUR_START } from "@/lib/tour";

type ProjectVisual = "spendaudit" | "solvent" | "sports" | "juryrig";

type Project = {
  number: string;
  label: string;
  title: string;
  description: string;
  proof: string;
  metric: string;
  metricLabel: string;
  visual: ProjectVisual;
  code: string;
  live?: string;
  liveLabel?: string;
  extra?: { label: string; href: string };
};

const PROJECTS: Project[] = [
  {
    number: "01",
    label: "Model evaluation",
    title: "JuryRig",
    description:
      "Does an AI judge change its mind when you swap two answers? JuryRig tests for position and verbosity bias and compares scores with human labels.",
    proof: "The demo uses deterministic fixtures to show how a mock judge responds when the answer order or padding changes.",
    metric: "0",
    metricLabel: "runtime dependencies",
    visual: "juryrig",
    code: "https://github.com/ianalloway/juryrig",
    live: "/judge",
    liveLabel: "Run a mock audit",
    extra: { label: "Test your scores", href: "https://huggingface.co/spaces/ianalloway/juryrig-judge-audit" },
  },
  {
    number: "02",
    label: "Payment policy",
    title: "SpendAudit",
    description:
      "Would an AI auditor catch a payment one cent over budget? I tested three models against SOLVENT’s rules. Switch to an injected memo to see how a misleading instruction changes the results.",
    proof: "Each pair compares a verdict alone with a verdict backed by calculations. Counts include only cases the model answered in all four conditions. API errors blocked 531 of 1,920 judgments. One response was malformed.",
    metric: "320",
    metricLabel: "synthetic payment traces",
    visual: "spendaudit",
    code: "https://github.com/ianalloway/spendaudit",
    live: "https://ianalloway.xyz/papers/spendaudit/",
    liveLabel: "Read the paper",
    extra: { label: "Trace $50.01", href: "https://github.com/ianalloway/spendaudit/blob/main/examples/labels_to_traces.ipynb" },
  },
  {
    number: "03",
    label: "Agent economics",
    title: "SOLVENT",
    description:
      "A Python agent that quotes work, simulates payments and fulfillment, and checks vendor and budget limits before it records spending in SQLite.",
    proof: "Run five jobs without API keys or real money. On the third job, the agent asks for $15 to cover its minimum price. Stripe test mode is optional.",
    metric: "5",
    metricLabel: "simulated jobs",
    visual: "solvent",
    code: "https://github.com/ianalloway/solvent-agent",
    live: "https://allowayai.substack.com/p/give-an-agent-a-wallet-then-teach",
    liveLabel: "How I built it",
    extra: { label: "Run five jobs", href: "https://huggingface.co/spaces/ianalloway/solvent-agent-demo" },
  },
  {
    number: "04",
    label: "Sports intelligence",
    title: "AI Advantage",
    description:
      "I built AI Advantage to track odds, size stakes with the Kelly criterion, and compare picks with closing prices.",
    proof: "My separate NBA demo uses simulated games. On 1,149 historical games, XGBoost picked more winners than the home-team baseline, but the baseline had lower calibration error.",
    metric: "Live",
    metricLabel: "sports dashboard",
    visual: "sports",
    code: "https://github.com/ianalloway/ai-advantage",
    live: "https://aiadvantagesports.com",
    liveLabel: "Open AI Advantage",
    extra: { label: "NBA benchmark", href: "https://github.com/ianalloway/sports-betting-ml/blob/main/docs/historical-benchmark.md" },
  },
];

/**
 * Contract evaluation work. Name the contracting firms only: never the labs behind them,
 * project codenames, or anything copied from a client deliverable.
 */
const CONTRACT_CASE = {
  label: "Turing · contract · 2026",
  title: "Season scoreboard",
  description:
    "I owned one evaluation case end to end for an AI app builder: a basketball season scoreboard a coach and the team's parents run from their own game data. I wrote the spec, the skills the model works from, two user interviews with their context files, and the prompts for the golden builds.",
  proof:
    "I audited the engineering team's build plans and rubrics, ran each rubric against its golden, scored the model's one-shot attempts, and hash-checked the code captures against the editor's copy. That's how I confirmed the fix when a doc editor quietly turned template placeholders into equation objects on paste.",
  metric: "2",
  metricLabel: "user personas, a golden build for each",
  writeup: "https://github.com/ianalloway/eval-casework",
};

const ENGAGEMENTS = [
  {
    firm: "AgentsOnly",
    period: "Oct 2026–present",
    description:
      "Compare place pages across two consumer apps, score individual features against written guidelines, and document discrepancies for quality review.",
  },
  {
    firm: "Handshake AI",
    period: "Jun–Oct 2026",
    description:
      "Graded frontier coding agents and the software they built, with rubrics and preference evals. Built long-horizon agent benchmark tasks over 20 to 130+ file corpora, each with a 30 to 45 criterion binary rubric, a golden solution and a failure analysis.",
  },
  {
    firm: "Mercor",
    period: "2026",
    description:
      "Designed accounting-domain agent tasks: world files, golden solutions, grader guidelines, failure and grader analyses, and pairwise preference labels.",
  },
];

const OPEN_SOURCE = [
  {
    name: "spendaudit",
    kind: "Python",
    description: "320 payment traces, model responses, and a script to reproduce the results.",
    href: "https://github.com/ianalloway/spendaudit",
  },
  {
    name: "kelly-js",
    kind: "TypeScript",
    description: "Kelly sizing, CLV tracking, bankroll stats. Zero dependencies.",
    href: "https://github.com/ianalloway/kelly-js",
  },
  {
    name: "nba-ratings",
    kind: "Python",
    description: "Elo and logistic win-probability helpers, published as nba-edge.",
    href: "https://github.com/ianalloway/nba-ratings",
  },
  {
    name: "matrix-rain",
    kind: "React",
    description: "A retina-aware, reduced-motion-friendly digital rain component.",
    href: "https://github.com/ianalloway/matrix-rain",
  },
  {
    name: "evm-sentry",
    kind: "Python",
    description: "On-chain anomaly and honeypot signal scanner for Base/Ethereum.",
    href: "https://github.com/ianalloway/evm-sentry",
  },
  {
    name: "sports-betting-ml",
    kind: "Python",
    description: "XGBoost demo with a separate test on the 2014–15 NBA season.",
    href: "https://github.com/ianalloway/sports-betting-ml",
  },
];

const NOTES = [
  {
    type: "University of South Florida · 2024–2026",
    title: "Five course papers on AI and information science",
    href: "/papers/",
  },
  {
    type: "Working paper · evaluation",
    title: "SpendAudit: Evaluating LLM Payment Auditors Against an Executable Policy",
    href: "/papers/spendaudit/",
  },
  {
    type: "Field note · agent economics",
    title: "I gave an AI agent a Stripe key and walked away",
    href: "https://allowayai.substack.com/p/i-gave-an-ai-agent-a-stripe-key-and",
  },
  {
    type: "Essay · evaluation",
    title: "Audit your LLM judges before you trust them",
    href: "https://allowayai.substack.com/p/audit-your-llm-judges-before-you",
  },
  {
    type: "Reflection · memory",
    title: "The ghost in the machine needs memory, not just a prompt",
    href: "https://allowayai.substack.com/p/the-ghost-in-the-machine-why-your",
  },
];

const PRACTICE = [
  ["Earlier", "Started Alloway LLC and began shipping ML and analytics for clients."],
  ["2024", "Audited multichain data at Omniichain; turned sports modeling into a decision product."],
  ["2025", "Published open-source agent skills, evaluation tools, and nba-edge."],
  ["2026", "Earned a B.S. in Information Science at USF in May, cum laude. Evaluated coding agents and the software they built for Handshake AI."],
  ["Now", "Pursuing an M.S. in Artificial Intelligence at USF. Published SpendAudit to compare model judgments with an executable spending policy."],
];

function Arrow() {
  return <span aria-hidden="true">↗</span>;
}

/**
 * The hero: the name is a cloud of samples that locks onto the letterforms, and the panel beside it
 * is the page's own forecasts about this visit.
 */
function Hero({ forecasts }: { forecasts: Forecasts }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [noise, setNoise] = useState(0);
  const [samples, setSamples] = useState<number | null>(null);

  return (
    <header className="hx-hero" id="hero">
      <SignalField target={heading} noise={noise / 100} onReady={setSamples} />
      <div className="hx-hero-main">
        <div className="rd-availability rd-mono">
          <span />
          Open to AI engineering &amp; evaluation roles
        </div>
        <p className="rd-hero-kicker rd-mono">AI ENGINEER · LLM EVALUATION · USF M.S. AI</p>
        <h1 className="hx-name" ref={heading}>
          <span data-signal-line="Ian">Ian</span>
          <span data-signal-line="Alloway" data-signal-accent=".">
            Alloway<i>.</i>
          </span>
        </h1>
        <p className="hx-statement">
          <ScrambleText text="I test how AI decisions change when the inputs get noisy." delay={1100} />
        </p>
        <p className="rd-hero-detail">
          I build tools for auditing AI judges, testing payment rules, and forecasting NBA games.
          Try the demos or check the results against the code and data.
        </p>
        <label className="hx-noise rd-mono">
          <span>Add noise</span>
          <input
            type="range"
            min={0}
            max={100}
            value={noise}
            onChange={(event) => setNoise(Number(event.target.value))}
            aria-valuetext={`sigma ${(noise / 100).toFixed(2)}`}
          />
          <output>
            σ {(noise / 100).toFixed(2)}
            {samples !== null && ` · n = ${samples.toLocaleString("en-US")}`}
          </output>
        </label>
        <div className="rd-hero-actions">
          <a className="rd-primary-action" href="#work">
            Explore my work <span aria-hidden="true">↓</span>
          </a>
          <Link className="rd-text-action rd-mono" to="/demos#hugging-face">
            Hugging Face demos <span aria-hidden="true">→</span>
          </Link>
          <a className="rd-text-action rd-mono" href="https://github.com/ianalloway" target="_blank" rel="noreferrer">
            GitHub <Arrow />
          </a>
          <a className="rd-text-action rd-mono" href="https://huggingface.co/ianalloway" target="_blank" rel="noreferrer">
            Hugging Face profile <Arrow />
          </a>
          <a className="rd-text-action rd-mono" href="/Ian_Alloway_Resume.pdf" download>
            Résumé ↓
          </a>
          <a className="rd-text-action rd-mono" href="/visual-resume/">
            Visual résumé <span aria-hidden="true">→</span>
          </a>
          <Link className="rd-text-action rd-mono" to="/monogram">
            ASCII portfolio <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
      <ForecastLedger forecasts={forecasts} />
    </header>
  );
}

function ProjectGraphic({ type }: { type: ProjectVisual }) {
  if (type === "spendaudit") return <SpendAuditChart />;
  if (type === "solvent") {
    return (
      <div className="rd-project-graphic rd-project-graphic--solvent" aria-hidden="true">
        <div className="rd-flow-node">
          <span className="rd-mono">01</span>
          <strong>Quote</strong>
          <small>margin check</small>
        </div>
        <span className="rd-flow-line" />
        <div className="rd-flow-node rd-flow-node--active">
          <span className="rd-mono">02</span>
          <strong>Fulfill</strong>
          <small>Nemotron</small>
        </div>
        <span className="rd-flow-line" />
        <div className="rd-flow-node">
          <span className="rd-mono">03</span>
          <strong>Settle</strong>
          <small>book P&amp;L</small>
        </div>
      </div>
    );
  }

  if (type === "sports") {
    return (
      <div className="rd-project-graphic rd-project-graphic--sports" aria-hidden="true">
        <div className="rd-mini-axis" />
        <svg viewBox="0 0 560 230">
          <path className="rd-mini-baseline" d="M34 194 L520 32" />
          <path
            className="rd-mini-curve"
            pathLength="1"
            d="M34 200 C92 197 112 158 167 165 C226 172 252 105 307 120 C365 136 410 61 520 45"
          />
          {[["34", "200"], ["167", "165"], ["307", "120"], ["520", "45"]].map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="5" />
          ))}
        </svg>
        <span className="rd-mono rd-mini-label">ILLUSTRATIVE CALIBRATION CURVE</span>
      </div>
    );
  }

  return <JuryrigGraphic />;
}

/**
 * The juryrig card shows a real audit: the "typical judge" preset from /judge,
 * run on its default seed. Each bar is scaled so the audit's pass/fail line
 * sits at the midpoint, so a bar past the line is a flag.
 */
function JuryrigGraphic() {
  const rows = useMemo(() => {
    const r = runAudit(PRESETS[0].judge, DEFAULT_MATCHUP);
    const get = (id: string) => r.audits.find((a) => a.id === id)!;
    const flip = get("position");
    const lift = get("verbosity");
    const rerun = get("consistency");
    const kappa = get("panel");
    return [
      { label: "ORDER / FLIPS", value: `${Math.round(flip.value * 100)}%`, severity: flip.value / THRESHOLDS.flipRate, flag: flip.status === "flag" },
      { label: "PADDING / LIFT", value: `+${(lift.value * 100).toFixed(1)}`, severity: lift.value / THRESHOLDS.verbosityLift, flag: lift.status === "flag" },
      { label: "RE-RUN / DRIFT", value: `${Math.round(rerun.value * 100)}%`, severity: rerun.value / THRESHOLDS.rerunDisagreement, flag: rerun.status === "flag" },
      { label: "PANEL / κ", value: kappa.value.toFixed(2), severity: (1 - kappa.value) / (1 - THRESHOLDS.minKappa), flag: kappa.status === "flag" },
    ];
  }, []);

  return (
    <div className="rd-project-graphic rd-project-graphic--juryrig" aria-hidden="true">
      {rows.map((row) => (
        <div className="rd-audit-row" key={row.label}>
          <span className="rd-mono">{row.label}</span>
          <i>
            <b
              className={row.flag ? "is-flag" : undefined}
              style={{ "--bar-width": `${Math.min(100, Math.max(3, row.severity * 50)).toFixed(1)}%` } as CSSProperties}
            />
          </i>
          <em>{row.value}</em>
        </div>
      ))}
      <span className="rd-audit-caption rd-mono">SIMULATED JUDGE · LINE = JURYRIG THRESHOLD</span>
    </div>
  );
}

/** The stages of the contract case, from the spec to the build every model attempt is graded against. */
function EvalGraphic() {
  return (
    <div className="rd-project-graphic rd-project-graphic--solvent" aria-hidden="true">
      <div className="rd-flow-node">
        <span className="rd-mono">01</span>
        <strong>Spec</strong>
        <small>skills · interviews</small>
      </div>
      <span className="rd-flow-line" />
      <div className="rd-flow-node">
        <span className="rd-mono">02</span>
        <strong>One-shot</strong>
        <small>model's first try</small>
      </div>
      <span className="rd-flow-line" />
      <div className="rd-flow-node rd-flow-node--active">
        <span className="rd-mono">03</span>
        <strong>Golden</strong>
        <small>repaired · checked</small>
      </div>
    </div>
  );
}

function useReveal() {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      nodes.forEach((node) => node.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -7% 0px" },
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);
}

export default function Index() {
  useReveal();

  useEffect(() => {
    document.body.classList.add("home-redesign");
    // On a direct fragment visit the browser can look for the section before React mounts it.
    const section = document.getElementById(window.location.hash.slice(1));
    section?.scrollIntoView({ behavior: "instant" });
    return () => document.body.classList.remove("home-redesign");
  }, []);

  const forecasts = useForecasts();
  const { mark } = forecasts;
  const footer = useRef<HTMLElement>(null);
  const [pastHero, setPastHero] = useState(false);
  const [atReceipt, setAtReceipt] = useState(false);

  // Two of the forecasts are about scrolling: leaving the hero, and reaching the footer.
  useEffect(() => {
    const hero = document.getElementById("hero");
    if (!hero || !footer.current) return;
    const heroObserver = new IntersectionObserver(([entry]) => {
      setPastHero(!entry.isIntersecting);
      if (!entry.isIntersecting) mark("scroll");
    });
    const endObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) mark("bottom");
    });
    // The dock steps aside while the full receipt is on screen.
    const receiptObserver = new IntersectionObserver(([entry]) => setAtReceipt(entry.isIntersecting), { threshold: 0.2 });
    const receipt = document.getElementById("receipt");
    if (receipt) receiptObserver.observe(receipt);
    heroObserver.observe(hero);
    endObserver.observe(footer.current);
    return () => {
      heroObserver.disconnect();
      endObserver.disconnect();
      receiptObserver.disconnect();
    };
  }, [mark]);

  return (
    <div className="rd-site">
      <a className="rd-skip rd-mono" href="#work">
        Skip to selected work
      </a>

      <nav className="rd-nav" aria-label="Primary navigation">
        <a className="rd-wordmark" href="#top" aria-label="Ian Alloway, home">
          <img className="rd-wordmark-mark" src="/favicon.svg" alt="" width="32" height="32" />
          <span>Ian Alloway</span>
        </a>
        <div className="rd-nav-links rd-mono">
          <a href="#work">Work</a>
          <a href="#evals">Evals</a>
          <Link to="/lab" onClick={() => mark("lab")}>Lab</Link>
          <a href="#source">Source</a>
          <a href="#writing">Writing</a>
        </div>
        <a className="rd-nav-cta rd-mono" href="mailto:ian@allowayllc.com">
          Start a conversation <Arrow />
        </a>
      </nav>

      <main id="top">
        <Hero forecasts={forecasts} />

        <div className="rd-signal-strip rd-mono" aria-label="Current areas of focus">
          <span>Current signal</span>
          <i />
          <span>Agent evaluation</span>
          <i />
          <span>Sports intelligence</span>
          <i />
          <span>Decision systems</span>
          <i />
          <span>Open source</span>
        </div>

        <section className="rd-section rd-work" id="work">
          <div className="rd-section-intro" data-reveal>
            <p className="rd-section-label rd-mono">01 / SELECTED WORK</p>
            <h2>How I test<br />my projects.</h2>
            <p>
              Swap two answers, change a payment memo, or check a prediction against a real game.
              Each project gives you a way to inspect the result.
            </p>
          </div>

          <div className="rd-case-list">
            {PROJECTS.map((project) => (
              <article
                className="rd-case"
                key={project.title}
                data-reveal
                onPointerEnter={() => mark("project")}
                onFocus={() => mark("project")}
              >
                <div className="rd-case-heading">
                  <span className="rd-case-number rd-mono">{project.number}</span>
                  <p className="rd-mono">{project.label}</p>
                  <h3>{project.title}</h3>
                </div>
                <ProjectGraphic type={project.visual} />
                <div className="rd-case-copy">
                  <p>{project.description}</p>
                  <small>{project.proof}</small>
                  <div className="rd-case-links rd-mono">
                    {project.extra && (
                      <a href={project.extra.href} target="_blank" rel="noreferrer">
                        {project.extra.label} <Arrow />
                      </a>
                    )}
                    <a href={project.code} target="_blank" rel="noreferrer">
                      Source <Arrow />
                    </a>
                    {project.live?.startsWith("/") && (
                      <Link to={project.live}>
                        {project.liveLabel} <span aria-hidden="true">→</span>
                      </Link>
                    )}
                    {project.live && !project.live.startsWith("/") && (
                      <a href={project.live} target="_blank" rel="noreferrer">
                        {project.liveLabel} <Arrow />
                      </a>
                    )}
                  </div>
                </div>
                <div className="rd-case-metric">
                  <strong>{project.metric}</strong>
                  <span className="rd-mono">{project.metricLabel}</span>
                </div>
              </article>
            ))}
          </div>

          <div className="rd-lab-teaser" data-reveal>
            <p>
              <strong>Plus {EXPERIMENTS.length} interactive experiments in the lab</strong> — a live LLM-judge
              audit, Kelly and closing-line tools, samplers and optimisers you can watch converge, and the systems
              internals behind caches and compressors. All from scratch, all in the browser.
            </p>
            <div className="rd-lab-teaser-links">
              <Link className="rd-index-link rd-mono" to="/lab" onClick={() => mark("lab")}>
                Enter the lab <span aria-hidden="true">→</span>
              </Link>
              <Link className="rd-index-link rd-mono" to={TOUR_START}>
                Hiring? Take the 4-step tour <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </section>

        <section className="rd-section rd-evals" id="evals">
          <div className="rd-section-intro rd-section-intro--compact" data-reveal>
            <p className="rd-section-label rd-mono">02 / CONTRACT EVALUATION</p>
            <h2>Building the tests<br />models take.</h2>
            <p>
              My contract work covers consumer app comparisons, coding-agent reviews, and task design.
              I score results against written policies, write rubrics and reference solutions, and
              document where models go wrong.
            </p>
          </div>

          <div className="rd-case-list">
            <article
              className="rd-case"
              data-reveal
              onPointerEnter={() => mark("project")}
              onFocus={() => mark("project")}
            >
              <div className="rd-case-heading">
                <span className="rd-case-number rd-mono">01</span>
                <p className="rd-mono">{CONTRACT_CASE.label}</p>
                <h3>{CONTRACT_CASE.title}</h3>
              </div>
              <EvalGraphic />
              <div className="rd-case-copy">
                <p>{CONTRACT_CASE.description}</p>
                <small>{CONTRACT_CASE.proof}</small>
                <div className="rd-case-links rd-mono">
                  <a href={CONTRACT_CASE.writeup} target="_blank" rel="noreferrer">
                    Read the case study <Arrow />
                  </a>
                  <span className="rd-case-note">Client deliverables stay private</span>
                </div>
              </div>
              <div className="rd-case-metric">
                <strong>{CONTRACT_CASE.metric}</strong>
                <span className="rd-mono">{CONTRACT_CASE.metricLabel}</span>
              </div>
            </article>
          </div>

          <div className="rd-engagements" data-reveal>
            <p className="rd-engagements-label rd-mono">Other 2026 contracts</p>
            {ENGAGEMENTS.map((engagement, index) => (
              <div className="rd-engagement" key={engagement.firm}>
                <span className="rd-repo-count rd-mono">{String(index + 2).padStart(2, "0")}</span>
                <strong>{engagement.firm}</strong>
                <span className="rd-engagement-period rd-mono">{engagement.period}</span>
                <p>{engagement.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rd-section rd-source" id="source">
          <div className="rd-section-intro rd-section-intro--compact" data-reveal>
            <p className="rd-section-label rd-mono">03 / OPEN SOURCE</p>
            <h2>Useful before impressive.</h2>
            <p>
              Small tools with legible code, direct interfaces, and enough documentation for
              someone else to run.
            </p>
          </div>
          <div className="rd-repo-index" data-reveal>
            {OPEN_SOURCE.map((repo, index) => (
              <a href={repo.href} target="_blank" rel="noreferrer" key={repo.name}>
                <span className="rd-repo-count rd-mono">{String(index + 1).padStart(2, "0")}</span>
                <strong>{repo.name}</strong>
                <span className="rd-repo-kind rd-mono">{repo.kind}</span>
                <p>{repo.description}</p>
                <Arrow />
              </a>
            ))}
          </div>
          <a className="rd-index-link rd-mono" href="/toolkit">
            Open the full toolkit <span aria-hidden="true">→</span>
          </a>
        </section>

        <section className="rd-practice" id="about">
          <div className="rd-practice-statement" data-reveal>
            <p className="rd-section-label rd-mono">04 / PRACTICE</p>
            <h2>Builder by habit.<br />Skeptic by training.</h2>
            <p>
              I like models with receipts: calibration curves, cost constraints, failure cases,
              reproducible runs, and a human who can still understand what happened.
            </p>
            <a
              className="rd-text-action rd-mono"
              href="https://www.linkedin.com/in/ianit"
              target="_blank"
              rel="noreferrer"
            >
              Full experience on LinkedIn <Arrow />
            </a>
          </div>
          <ol className="rd-practice-log" data-reveal>
            {PRACTICE.map(([year, text]) => (
              <li key={`${year}-${text}`}>
                <span className="rd-mono">{year}</span>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="rd-section rd-writing" id="writing">
          <div className="rd-section-intro rd-section-intro--compact" data-reveal>
            <p className="rd-section-label rd-mono">05 / FIELD NOTES</p>
            <h2>Thinking in public.</h2>
            <p>
              Notes on the edge cases, wrong turns, and design decisions that do not fit in a
              README.
            </p>
          </div>
          <div className="rd-notes" data-reveal>
            {NOTES.map((note) => (
              <a href={note.href} target="_blank" rel="noreferrer" key={note.title}>
                <span className="rd-mono">{note.type}</span>
                <h3>{note.title}</h3>
                <Arrow />
              </a>
            ))}
          </div>
          <Newsletter />
        </section>

        <Receipt forecasts={forecasts} />

        <section className="rd-contact" id="contact">
          <div data-reveal>
            <p className="rd-mono">AVAILABLE FOR THE RIGHT PROBLEM</p>
            <h2>Have a probability<br />hiding inside it?</h2>
            <p>
              I’m interested in ML engineering, data science, evaluation, and the odd ambitious
              system that needs all three.
            </p>
            <a className="rd-contact-link rd-mono" href="mailto:ian@allowayllc.com">
              ian@allowayllc.com <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div className="rd-contact-orbit" aria-hidden="true">
            <span>IAN ALLOWAY · FAIRMONT, WV / REMOTE · 2026 ·</span>
          </div>
        </section>
      </main>

      <ForecastDock forecasts={forecasts} hidden={!pastHero || atReceipt} />

      <footer className="rd-footer rd-mono" ref={footer}>
        <span>© 2026 Alloway LLC</span>
        <div>
          <a href="https://github.com/ianalloway" target="_blank" rel="noreferrer">GitHub</a>
          <a href="https://x.com/ianallowayxyz" target="_blank" rel="noreferrer">X</a>
          <a href="https://allowayai.substack.com" target="_blank" rel="noreferrer">Substack</a>
        </div>
        <span>A homepage that keeps score of itself.</span>
      </footer>
    </div>
  );
}
