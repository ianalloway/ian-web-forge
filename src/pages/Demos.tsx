import { useEffect, useMemo, useState } from 'react';
import { Terminal, ExternalLink, GitBranch as Github, Calculator, LineChart, Cpu, Trophy, Coins, Gamepad2 } from 'lucide-react';
import MatrixRain from '@/components/MatrixRain';
import { kelly, convertOdds, arbitrage } from '@/lib/kelly';

/** Live product demos for the flagship repos.
 *  kelly-js math runs IN THIS PAGE (vendored helper, no install-time GitHub dependency).
 *  The NBA ratings model and Sports ML dashboard run on Streamlit.
 *  ai-advantage is the production site. */

const STREAMLIT_EDGE = 'https://nba-edge-demo.streamlit.app';

const HUGGING_FACE_SPACES = [
  {
    slug: 'solvent-agent-demo',
    title: 'SOLVENT',
    description: 'Run five simulated jobs, then change the budget to see which offers the agent accepts.',
  },
  {
    slug: 'juryrig-judge-audit',
    title: 'JuryRig Judge Audit',
    description: 'Paste an AI judge’s scores to check whether it favors the first answer or the longer one.',
  },
  {
    slug: 'browser-agent-benchmark',
    title: 'Browser Agent Benchmark',
    description: 'Read the benchmark write-up on how to verify that a browser agent actually finished a task.',
  },
  {
    slug: 'sports-betting-ml',
    title: 'Sports ML Dashboard',
    description: 'Compare NBA matchup probabilities from an XGBoost model trained on simulated games.',
  },
];

function SectionShell({
  id,
  icon: Icon,
  title,
  repo,
  blurb,
  children,
}: {
  id: string;
  icon: typeof Calculator;
  title: string;
  repo: string;
  blurb: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="mb-14">
      <div className="flex items-center gap-2 mb-1">
        <Icon size={18} className="text-primary" />
        <h2 className="text-xl md:text-2xl font-bold font-mono text-primary matrix-text">{title}</h2>
      </div>
      <p className="text-muted-foreground text-sm mb-1">{blurb}</p>
      <a
        href={`https://github.com/${repo}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-xs font-mono text-primary/70 hover:text-primary mb-4"
      >
        <Github size={12} /> {repo}
      </a>
      <div className="rounded-md border border-primary/30 bg-card/60 p-4 md:p-6 backdrop-blur-sm">{children}</div>
    </section>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: 'good' | 'bad' }) {
  const color =
    accent === 'good' ? 'text-green-400' : accent === 'bad' ? 'text-red-400' : 'text-primary';
  return (
    <div className="rounded border border-primary/20 bg-background/60 px-3 py-2">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono">{label}</div>
      <div className={`text-lg font-bold font-mono ${color}`}>{value}</div>
    </div>
  );
}

function KellyCalculator() {
  const [winProb, setWinProb] = useState(58);
  const [odds, setOdds] = useState(-110);
  const [bankroll, setBankroll] = useState(1000);

  const result = useMemo(() => kelly(winProb / 100, odds), [winProb, odds]);
  const conv = useMemo(() => convertOdds(odds), [odds]);

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div className="space-y-5">
        <label className="block">
          <span className="text-xs font-mono text-primary/80">
            Your model&apos;s win probability: <b>{winProb}%</b>
          </span>
          <input
            type="range"
            min={35}
            max={80}
            value={winProb}
            onChange={(e) => setWinProb(Number(e.target.value))}
            className="w-full accent-green-500"
          />
        </label>
        <label className="block">
          <span className="text-xs font-mono text-primary/80">American odds offered</span>
          <input
            aria-label="American odds offered"
            type="number"
            step={5}
            value={odds}
            onChange={(e) => setOdds(Number(e.target.value) || -110)}
            className="mt-1 w-full rounded border border-primary/30 bg-background/80 px-3 py-2 font-mono text-sm text-primary"
          />
          <span className="text-[11px] text-muted-foreground font-mono">
            = {conv.decimal.toFixed(2)} decimal · market implies {(conv.impliedProbability * 100).toFixed(1)}%
          </span>
        </label>
        <label className="block">
          <span className="text-xs font-mono text-primary/80">Bankroll ($)</span>
          <input
            aria-label="Bankroll ($)"
            type="number"
            step={100}
            min={0}
            value={bankroll}
            onChange={(e) => setBankroll(Math.max(0, Number(e.target.value) || 0))}
            className="mt-1 w-full rounded border border-primary/30 bg-background/80 px-3 py-2 font-mono text-sm text-primary"
          />
        </label>
      </div>
      <div className="grid grid-cols-2 gap-3 content-start">
        <Stat
          label="Edge"
          value={`${result.edge >= 0 ? '+' : ''}${(result.edge * 100).toFixed(1)} pts`}
          accent={result.hasEdge ? 'good' : 'bad'}
        />
        <Stat label="EV per $100" value={`$${(result.ev * 100).toFixed(2)}`} accent={result.ev >= 0 ? 'good' : 'bad'} />
        <Stat label="Full Kelly" value={`${(result.fraction * 100).toFixed(1)}%`} />
        <Stat label="Half Kelly" value={`${(result.halfKelly * 100).toFixed(1)}%`} />
        <div className="col-span-2 rounded border border-primary/20 bg-background/60 px-3 py-2">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono">
            Recommended stake (half-Kelly)
          </div>
          <div className="text-2xl font-bold font-mono text-primary">
            ${result.halfDollars(bankroll).toFixed(2)}
          </div>
          {!result.hasEdge && (
            <div className="text-xs font-mono text-red-400 mt-1">
              No edge at this price — Kelly says bet $0.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ArbChecker() {
  const [oddsA, setOddsA] = useState(110);
  const [oddsB, setOddsB] = useState(-105);
  const arb = useMemo(() => arbitrage(oddsA, oddsB, 100), [oddsA, oddsB]);

  return (
    <div className="mt-6 pt-5 border-t border-primary/20">
      <div className="text-xs font-mono text-primary/80 mb-3">
        Bonus: two-book arbitrage checker (same market, best price each side)
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 items-end">
        <label className="block">
          <span className="text-[11px] font-mono text-muted-foreground">Book 1 — side A</span>
          <input
            aria-label="Book 1 — side A"
            type="number"
            step={5}
            value={oddsA}
            onChange={(e) => setOddsA(Number(e.target.value) || 100)}
            className="mt-1 w-full rounded border border-primary/30 bg-background/80 px-3 py-2 font-mono text-sm text-primary"
          />
        </label>
        <label className="block">
          <span className="text-[11px] font-mono text-muted-foreground">Book 2 — side B</span>
          <input
            aria-label="Book 2 — side B"
            type="number"
            step={5}
            value={oddsB}
            onChange={(e) => setOddsB(Number(e.target.value) || -100)}
            className="mt-1 w-full rounded border border-primary/30 bg-background/80 px-3 py-2 font-mono text-sm text-primary"
          />
        </label>
        <Stat
          label="Overround"
          value={`${(arb.overround * 100).toFixed(1)}%`}
          accent={arb.hasArb ? 'good' : undefined}
        />
        <Stat
          label={arb.hasArb ? 'Guaranteed profit / $100' : 'Arb?'}
          value={arb.hasArb ? `$${arb.profitPct.toFixed(2)}` : 'none'}
          accent={arb.hasArb ? 'good' : 'bad'}
        />
      </div>
      {arb.hasArb && (
        <div className="text-xs font-mono text-green-400 mt-2">
          Stake ${arb.stakeA.toFixed(2)} on A and ${arb.stakeB.toFixed(2)} on B per $100 total.
        </div>
      )}
    </div>
  );
}

function StreamlitEmbed({ src, title }: { src: string; title: string }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <div>
      {!loaded ? (
        <button
          onClick={() => setLoaded(true)}
          className="w-full rounded border border-dashed border-primary/40 bg-background/40 py-10 text-center font-mono text-sm text-primary hover:bg-primary/10"
        >
          ▶ Load live app ({title})
          <div className="text-[11px] text-muted-foreground mt-1">
            Runs on Streamlit Community Cloud — free tier may take ~30s to wake up.
          </div>
        </button>
      ) : (
        <iframe
          src={`${src}/?embed=true`}
          title={title}
          className="w-full rounded border border-primary/30 bg-white"
          style={{ height: 640 }}
          loading="lazy"
        />
      )}
      <div className="mt-2 text-right">
        <a
          href={src}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-mono text-primary/70 hover:text-primary"
        >
          Open full app <ExternalLink size={12} />
        </a>
      </div>
    </div>
  );
}

const Demos = () => {
  useEffect(() => {
    // The section only exists after this lazy-loaded route mounts.
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
  }, []);

  return (
    <div className="min-h-screen bg-background relative">
      <MatrixRain />

      <nav className="sticky top-0 z-50 bg-background/90 backdrop-blur-sm border-b border-primary/30">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <a href="/" className="text-primary font-bold text-sm font-mono matrix-text flex items-center gap-2">
            <Terminal size={16} />
            IAN.SYS
          </a>
          <div className="flex flex-wrap gap-2 text-xs font-mono justify-end">
            <a href="#hugging-face" className="text-primary/80 hover:text-primary px-2 py-0.5 terminal-border rounded">
              Spaces
            </a>
            <a href="#kelly" className="text-primary/80 hover:text-primary px-2 py-0.5 terminal-border rounded">
              kelly-js
            </a>
            <a href="#solvent" className="text-primary/80 hover:text-primary px-2 py-0.5 terminal-border rounded">
              solvent
            </a>
            <a href="#nba-edge" className="text-primary/80 hover:text-primary px-2 py-0.5 terminal-border rounded">
              nba-edge
            </a>
            <a href="#ml" className="text-primary/80 hover:text-primary px-2 py-0.5 terminal-border rounded">
              ML
            </a>
            <a href="#product" className="text-primary/80 hover:text-primary px-2 py-0.5 terminal-border rounded">
              Product
            </a>
            <a href="#ballpark" className="text-primary/80 hover:text-primary px-2 py-0.5 terminal-border rounded">
              Ballpark
            </a>
            <a href="/lab" className="text-primary/80 hover:text-primary px-2 py-0.5 terminal-border rounded">
              [LAB]
            </a>
            <a href="/bots" className="text-primary/80 hover:text-primary px-2 py-0.5 terminal-border rounded">
              [BOTS]
            </a>
            <a href="/toolkit" className="text-primary/80 hover:text-primary px-2 py-0.5 terminal-border rounded">
              [TOOLKIT]
            </a>
            <a href="/" className="text-primary/80 hover:text-primary px-2 py-0.5 terminal-border rounded">
              [HOME]
            </a>
          </div>
        </div>
      </nav>

      <main className="relative z-10 max-w-5xl mx-auto px-4 pt-10 pb-20 [&>section]:scroll-mt-40 md:[&>section]:scroll-mt-32 lg:[&>section]:scroll-mt-24">
        <header className="mb-12 text-center">
          <p className="text-primary text-xs font-mono mb-2 terminal-border inline-block px-2 py-1">
            LIVE_DEMOS
          </p>
          <h1 className="text-3xl md:text-4xl font-bold matrix-text font-mono text-primary mb-3">
            Working product demos
          </h1>
          <p className="text-muted-foreground text-sm max-w-2xl mx-auto">
            Run an agent simulation, audit an AI judge, or explore NBA ratings and bet-sizing calculators.
          </p>
        </header>

        <section id="hugging-face" aria-labelledby="spaces-title" className="mb-14">
          <h2 id="spaces-title" className="mb-4 text-xl md:text-2xl font-bold font-mono text-primary matrix-text">
            Hugging Face Spaces
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {HUGGING_FACE_SPACES.map(({ slug, title, description }) => (
              <li key={slug}>
                <a
                  href={`https://huggingface.co/spaces/ianalloway/${slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block h-full rounded-md border border-primary/30 bg-card/60 p-4 hover:border-primary focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <span className="flex items-center justify-between gap-3 font-mono font-bold text-primary">
                    <span>{title}</span>
                    <ExternalLink size={15} aria-hidden="true" />
                  </span>
                  <span className="mt-1 block text-sm text-muted-foreground">{description}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <SectionShell
          id="kelly"
          icon={Calculator}
          title="kelly-js — bet sizing engine"
          repo="ianalloway/kelly-js"
          blurb="TypeScript Kelly criterion library. This calculator imports the real package and runs it in your browser."
        >
          <KellyCalculator />
          <ArbChecker />
        </SectionShell>

        <SectionShell
          id="solvent"
          icon={Coins}
          title="SOLVENT — agent workflow simulation"
          repo="ianalloway/solvent-agent"
          blurb="SOLVENT quotes jobs, checks vendor spending policies, and records transactions in SQLite. The figures below come from an offline simulation. Stripe test mode is optional."
        >
          <div className="space-y-5">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Stat label="Margin" value="94%" accent="good" />
              <Stat label="Revenue / run" value="$223" accent="good" />
              <Stat label="Jobs declined" value="1" accent="bad" />
              <Stat label="Treasury" value="$310" />
            </div>

            <ul className="grid md:grid-cols-2 gap-2 text-xs font-mono text-muted-foreground">
              <li className="rounded border border-primary/15 bg-background/40 px-3 py-2">
                <span className="text-primary">Onboarding</span> — first-run wizard picks model + interaction mode
              </li>
              <li className="rounded border border-primary/15 bg-background/40 px-3 py-2">
                <span className="text-primary">Payment verify</span> — polls Checkout Session until paid before compute
              </li>
              <li className="rounded border border-primary/15 bg-background/40 px-3 py-2">
                <span className="text-primary">Audit trail</span> — records PaymentIntent + Session IDs, not just plink_
              </li>
              <li className="rounded border border-primary/15 bg-background/40 px-3 py-2">
                <span className="text-primary">Issuing spend</span> — capped virtual cards per vendor (test mode)
              </li>
              <li className="rounded border border-primary/15 bg-background/40 px-3 py-2 md:col-span-2">
                <span className="text-primary">Live dashboard</span> — chat panel (type or mic via Web Speech API) + SSE treasury updates at{' '}
                <code className="text-primary/90">http://127.0.0.1:8787/</code>
              </li>
            </ul>

            <div className="rounded border border-primary/25 bg-background/50 p-4 space-y-2">
              <p className="text-xs font-mono text-primary font-bold uppercase tracking-wider">
                Try the interactive dashboard locally
              </p>
              <pre className="overflow-x-auto text-[11px] font-mono text-primary/90 leading-relaxed">
{`pip install -e ".[serve]"
python3 -m solvent serve --port 8787
python3 -m solvent worker   # optional second terminal
open http://127.0.0.1:8787/`}
              </pre>
              <p className="text-[11px] font-mono text-muted-foreground">
                Chat routes through the Nemotron agent loop; treasury and job cards refresh live via Server-Sent Events.
              </p>
            </div>

            <div className="relative rounded border border-primary/20 bg-background/40 overflow-hidden">
              <video
                src="/demos/solvent/solvent_demo.mp4"
                controls
                autoPlay
                muted
                loop
                className="w-full rounded"
                style={{ maxHeight: '420px' }}
              />
            </div>

            <a
              href="/demos/solvent/solvent_dashboard_actual.png"
              target="_blank"
              rel="noopener noreferrer"
              className="block rounded border border-primary/20 overflow-hidden hover:border-primary/40 transition-colors"
            >
              <img
                src="/demos/solvent/solvent_dashboard_actual.png"
                alt="SOLVENT treasury dashboard — revenue, spend, job cards, transaction log"
                width="1200"
                height="900"
                className="w-full"
                loading="lazy"
              />
            </a>

            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pt-1">
              <code className="text-[11px] font-mono text-primary/80 bg-background/60 border border-primary/20 rounded px-3 py-2">
                pip install solvent-agent &amp;&amp; solvent --no-onboard
              </code>
              <div className="flex flex-wrap gap-2 shrink-0">
                <a
                  href="https://github.com/ianalloway/solvent-agent"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded border border-primary/40 bg-background/50 px-3 py-1.5 font-mono text-xs text-primary hover:bg-primary/10"
                >
                  <Github size={12} /> Repository
                </a>
                <a
                  href="/demos/solvent/solvent_dashboard_actual.png"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded border border-primary/40 bg-background/50 px-3 py-1.5 font-mono text-xs text-primary hover:bg-primary/10"
                >
                  Full screenshot <ExternalLink size={12} />
                </a>
              </div>
            </div>
          </div>
        </SectionShell>

        <SectionShell
          id="nba-edge"
          icon={LineChart}
          title="nba-edge — Elo ratings & win probability"
          repo="ianalloway/nba-ratings"
          blurb="Python package for power ratings, win probability, and Kelly sizing. Live Streamlit app imports the package directly."
        >
          <StreamlitEmbed src={STREAMLIT_EDGE} title="nba-edge demo" />
        </SectionShell>

        <SectionShell
          id="ml"
          icon={Cpu}
          title="sports-betting-ml — model pipeline"
          repo="ianalloway/sports-betting-ml"
          blurb="The dashboard uses synthetic games. In a separate test on 1,149 NBA games from 2014–15, XGBoost picked 64% of winners and the home-team baseline picked 57%. The baseline had lower calibration error. The test did not include betting odds."
        >
          <div className="flex flex-wrap items-center gap-4 font-mono text-sm">
            <a
              href="https://ian-sports-betting-ml.streamlit.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded border border-primary/50 bg-primary/10 px-4 py-2 text-primary hover:bg-primary/20"
            >
              Open live Sports ML dashboard <ExternalLink size={14} />
            </a>
            <a
              href="https://github.com/ianalloway/sports-betting-ml/blob/main/docs/historical-benchmark.md"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-primary underline underline-offset-4"
            >
              Read the historical benchmark <ExternalLink size={14} />
            </a>
            <a
              href="https://github.com/ianalloway/sports-betting-ml#local-installation"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-primary underline underline-offset-4"
            >
              Run the dashboard locally <ExternalLink size={14} />
            </a>
          </div>
        </SectionShell>

        <SectionShell
          id="product"
          icon={Trophy}
          title="AI Advantage — production app"
          repo="ianalloway/ai-advantage"
          blurb="The full product: ML predictions, live odds, value-bet detection and Kelly sizing, deployed and running."
        >
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground font-mono">
              aiadvantagesports.com is the real deployed platform built on the three libraries above.
            </p>
            <a
              href="https://aiadvantagesports.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded border border-primary/50 bg-primary/10 px-4 py-2 font-mono text-sm text-primary hover:bg-primary/20 whitespace-nowrap"
            >
              Open live site <ExternalLink size={14} />
            </a>
          </div>
        </SectionShell>

        <SectionShell
          id="ballpark"
          icon={Gamepad2}
          title="Ballpark — multiplayer party game"
          repo="ianalloway/ballpark-game"
          blurb="Real-time estimation game for 2–8 players on their own devices. One player hosts and shares an invite link; everyone guesses the number and the closest guess scores."
        >
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <ul className="text-xs font-mono text-muted-foreground space-y-1">
              <li><span className="text-primary">Rules</span> — 8 rounds, 35s each; closest guess 3 pts, second 1, exact answer +2</li>
              <li><span className="text-primary">Netcode</span> — host browser is the referee; players sync through an MQTT relay over WSS</li>
              <li><span className="text-primary">Stack</span> — static browser game, no dedicated backend, works across phones and networks</li>
            </ul>
            <a
              href="/demos/ballpark/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded border border-primary/50 bg-primary/10 px-4 py-2 font-mono text-sm text-primary hover:bg-primary/20 whitespace-nowrap"
            >
              Play Ballpark <ExternalLink size={14} />
            </a>
          </div>
        </SectionShell>

        <footer className="text-center text-xs font-mono text-muted-foreground">
          <a href="/" className="text-primary/70 hover:text-primary">
            ← back to ianalloway.xyz
          </a>
        </footer>
      </main>
    </div>
  );
};

export default Demos;
