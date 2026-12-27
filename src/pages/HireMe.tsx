import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  CheckCircle2,
  DollarSign,
  Download,
  ExternalLink,
  FileText,
  GitBranch as Github,
  GraduationCap,
  Contact as Linkedin,
  Mail,
  ShieldCheck,
  Target,
  Terminal,
} from 'lucide-react';
import MatrixRain from '@/components/MatrixRain';

const fitPoints = [
  'ML Engineer roles where evaluation quality matters as much as model lift.',
  'Applied AI teams that need APIs, dashboards, and product-facing delivery around the model.',
  'Data science or analytics engineering roles with forecasting, experimentation, risk, or decision-support work.',
  'Teams that want someone who can ship clean public proof instead of just talking about what they could build.',
];

const outcomes = [
  { label: '320', detail: 'synthetic payment traces in SpendAudit, with policy labels and a script to reproduce the tables' },
  { label: '2', detail: 'Python packages on PyPI, solvent-agent and juryrig, each with CI and tests' },
  { label: '4', detail: 'flagship public projects that show modeling, evaluation, deployment, and tooling' },
  { label: 'Now', detail: 'B.S. Information Science completed; M.S. in AI in progress at USF' },
];

const SPENDAUDIT_PAPER = '/papers/spendaudit/';

const featuredWork = [
  {
    name: 'JuryRig',
    image: null,
    href: 'https://github.com/ianalloway/juryrig',
    stack: 'Python, Evaluation, Zero deps',
    whyItMatters:
      'I built a Python toolkit that checks whether a judge favors the first answer, rewards padding, or follows instructions hidden in a response.',
  },
  {
    name: 'SOLVENT',
    image: '/demos/solvent/solvent_dashboard_actual.png',
    href: 'https://github.com/ianalloway/solvent-agent',
    stack: 'Python, Stripe, Nemotron, SQLite',
    whyItMatters:
      'A Python agent simulates payment and fulfillment, checks spending policies, and records transactions in SQLite.',
  },
  {
    name: 'AI Advantage Sports',
    image: '/proof/ai-advantage-screenshot.png',
    href: 'https://github.com/ianalloway/ai-advantage',
    stack: 'Python, React, XGBoost, FastAPI',
    whyItMatters:
      'I built a dashboard for monitoring odds, comparing picks with closing prices, and tracking portfolio risk.',
  },
  {
    name: 'Sports Betting ML',
    image: '/proof/sports-betting-ml-demo.gif',
    href: 'https://github.com/ianalloway/sports-betting-ml',
    stack: 'Python, XGBoost, Streamlit',
    whyItMatters:
      'The demo uses synthetic data. I tested a separate model on 1,149 historical NBA games and published its predictions, calibration, and baseline comparison.',
  },
];

const workStyle = [
  'I build the layer around the model, not just the model itself.',
  'I favor evaluation honesty over inflated metrics and glossy dashboards.',
  'I document and package work so another engineer can actually use it.',
  'I am comfortable turning vague ideas into something stakeholders can click, inspect, and discuss.',
];

const STRIPE_PAYMENT_LINK = 'https://buy.stripe.com/eVqeVffca12t5tWfZofAc00';

const contractingDetails = [
  '1099 contractor work for ML prototypes, dashboards, evaluation tooling, and analytics delivery.',
  'Good fit for scoped build sprints, model evaluation cleanups, and product-facing data work.',
  'Secure kickoff payment through Stripe if you want to start with paid contract work instead of a long email chain.',
];

const education = [
  {
    title: 'B.S. Information Science',
    sub: 'University of South Florida',
    meta: 'May 2026 · cum laude · overall GPA 3.50/4.00',
  },
  {
    title: 'M.S. Artificial Intelligence',
    sub: 'University of South Florida',
    meta: 'Non-CS track · in progress since Fall 2026 · projected completion Fall 2027 (tentative)',
  },
];

const HireMe = () => {
  const [mounted, setMounted] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    if (mounted) {
      return;
    }

    const timer = window.setTimeout(() => setMounted(true), 0);
    return () => window.clearTimeout(timer);
  }, [mounted]);

  return (
    <div className="min-h-screen bg-black text-green-400 font-mono overflow-x-hidden">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-md bg-green-500 px-4 py-2 text-sm font-semibold text-black focus:not-sr-only focus:absolute focus:left-4 focus:top-4"
      >
        Skip to main content
      </a>
      <MatrixRain />

      <header className="fixed top-0 left-0 right-0 z-50 bg-black/82 backdrop-blur-md border-b border-green-500/20">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <Link to="/" className="text-lg md:text-xl font-bold tracking-tight hover:text-green-300 transition-colors flex items-center gap-2">
            <Terminal size={18} /> IAN.ALLOWAY
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm text-green-400/80">
            <a href="#fit" className="hover:text-green-300 transition-colors">FIT</a>
            <a href="#proof" className="hover:text-green-300 transition-colors">PROOF</a>
            <a href="#approach" className="hover:text-green-300 transition-colors">APPROACH</a>
            <a href="#contact" className="hover:text-green-300 transition-colors">CONTACT</a>
            <Link to="/bots" className="hover:text-green-300 transition-colors">BOTS</Link>
          </nav>
        </div>
      </header>

      <main id="main-content">
      <section className="relative z-10 px-4 pt-28 pb-16 md:pt-36 md:pb-24">
        <div className="max-w-6xl mx-auto grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div className={`transition-[opacity,transform] duration-700 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            <Badge className="mb-5 bg-green-500/10 text-green-300 border-green-500/30 hover:bg-green-500/10">
              OPEN TO WORK • AI Engineer / LLM Evaluation
            </Badge>
            <h1 className="text-5xl md:text-7xl font-bold leading-[0.95] tracking-tight text-white mb-5">
              Hire me for the part after the model too.
            </h1>
            <p className="text-lg md:text-xl text-green-400/75 max-w-3xl mb-5">
              I’m an AI and data engineer. I build Python tools to audit language models and TypeScript dashboards that help people inspect the results.
            </p>
            <p className="text-sm md:text-base text-green-400/65 max-w-2xl leading-relaxed mb-8">
              I’m looking for AI engineering, evaluation, and data science roles where I can design tests, investigate failures, and build tools that teams use to make decisions.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button className="bg-green-500 text-black hover:bg-green-400 font-mono" asChild>
                <a href="mailto:ian@allowayllc.com">
                  <Mail className="mr-2" size={16} /> Contact Me
                </a>
              </Button>
              <Button variant="outline" className="border-green-500/40 text-green-300 hover:bg-green-500/10 font-mono" asChild>
                <a href="/Ian_Alloway_Resume.pdf" download>
                  <Download className="mr-2" size={16} /> Download Resume
                </a>
              </Button>
              <Button variant="outline" className="border-green-500/40 text-green-300 hover:bg-green-500/10 font-mono" asChild>
                <a href="/visual-resume/">
                  <ExternalLink className="mr-2" size={16} /> Visual résumé
                </a>
              </Button>
              <Button variant="outline" className="border-green-500/40 text-green-300 hover:bg-green-500/10 font-mono" asChild>
                <a href={SPENDAUDIT_PAPER} target="_blank" rel="noopener noreferrer">
                  <FileText className="mr-2" size={16} /> Read SpendAudit
                </a>
              </Button>
            </div>
          </div>

          <Card className="border-green-500/20 bg-green-500/5 backdrop-blur-sm">
            <CardContent className="p-6">
              <p className="text-xs uppercase tracking-[0.2em] text-green-400/65 mb-4">The Simple Pitch</p>
              <div className="space-y-4 text-sm text-green-400/75 leading-relaxed">
                <p>I build tools for evaluating AI systems. SpendAudit compares model judgments with an executable payment policy. JuryRig tests whether changes in order or padding affect a judge’s score.</p>
                <p>I compare consumer app results for AgentsOnly. At Handshake AI I evaluated coding agents, and my work with Mercor and Turing has included task design, rubrics, and grader guidance.</p>
                <p>I’m based in Fairmont, West Virginia, and pursuing an M.S. in Artificial Intelligence at the University of South Florida.</p>
              </div>
              <div className="mt-6 border-t border-green-500/20 pt-4">
                <h2 className="text-xs uppercase tracking-[0.2em] text-green-400/65 mb-3">Start with the work</h2>
                <ul className="space-y-2 text-sm">
                  <li><a href="https://huggingface.co/spaces/ianalloway/juryrig-judge-audit" target="_blank" rel="noopener noreferrer" className="text-green-300 underline hover:text-green-200">Try JuryRig</a> <span className="text-green-400/75">· Audit a sample judge without an API key.</span></li>
                  <li><a href="https://github.com/ianalloway/spendaudit#reproducing" target="_blank" rel="noopener noreferrer" className="text-green-300 underline hover:text-green-200">Reproduce SpendAudit</a> <span className="text-green-400/75">· Recompute the working paper’s tables without API calls.</span></li>
                  <li><a href="https://huggingface.co/spaces/ianalloway/solvent-agent-demo" target="_blank" rel="noopener noreferrer" className="text-green-300 underline hover:text-green-200">Try SOLVENT</a> <span className="text-green-400/75">· See spending decisions with simulated funds.</span></li>
                  <li><a href="https://github.com/openclaw/openclaw/pull/230355" target="_blank" rel="noopener noreferrer" className="text-green-300 underline hover:text-green-200">OpenClaw PR #230355</a> <span className="text-green-400/75">· Co-authored a diagnostic fix shipped in </span><a href="https://github.com/openclaw/openclaw/releases/tag/v2026.12.21" target="_blank" rel="noopener noreferrer" className="text-green-300 underline hover:text-green-200">v2026.12.21</a><span className="text-green-400/75"> without granting privileged access.</span></li>
                </ul>
              </div>
              <div className="mt-6 flex flex-wrap gap-3 text-sm">
                <a href="https://github.com/ianalloway" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-green-300 hover:text-green-200 transition-colors">
                  <Github size={15} /> GitHub
                </a>
                <a href="https://www.linkedin.com/in/ianit" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-green-300 hover:text-green-200 transition-colors">
                  <Linkedin size={15} /> LinkedIn
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section id="fit" className="relative z-10 px-4 pb-16">
        <div className="max-w-6xl mx-auto grid gap-4 md:grid-cols-2">
          {fitPoints.map((point) => (
            <div key={point} className="rounded-2xl border border-green-500/20 bg-green-500/5 px-5 py-5 backdrop-blur-sm flex gap-3">
              <Target size={18} className="text-green-300 mt-0.5 shrink-0" />
              <p className="text-sm text-green-400/78 leading-relaxed">{point}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="relative z-10 px-4 py-16 bg-green-500/5">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
          {outcomes.map((item) => (
            <Card key={item.label} className="border-green-500/20 bg-black/50">
              <CardContent className="p-5">
                <div className="text-3xl md:text-4xl font-bold text-white mb-2">{item.label}</div>
                <p className="text-sm text-green-400/70 leading-relaxed">{item.detail}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section id="proof" className="relative z-10 px-4 py-16">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-3xl mb-10">
            <p className="text-xs uppercase tracking-[0.2em] text-green-400/65 mb-3">Proof</p>
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Selected projects</h2>
            <p className="text-sm md:text-base text-green-400/72 leading-relaxed">
              Explore the code behind my evaluation tools, agent simulations, and sports forecasts.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {featuredWork.map((project) => (
              <Card key={project.name} className="overflow-hidden border-green-500/20 bg-black/55 backdrop-blur-sm">
                <div className="aspect-[16/10] min-h-[230px] overflow-hidden border-b border-green-500/20 bg-black/40">
                  {project.image ? (
                    <img
                      src={project.image}
                      alt={project.name}
                      width="640"
                      height="400"
                      loading="lazy"
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <div className="flex h-full flex-col justify-center gap-3 px-[7%] font-mono">
                      <p className="text-xs uppercase tracking-widest text-green-300">JuryRig / mock judges</p>
                      <table className="w-full text-left text-xs sm:text-sm text-green-100">
                        <thead><tr><th>Test</th><th>Fair</th><th>Rigged</th></tr></thead>
                        <tbody className="divide-y divide-green-500/20">
                          <tr><th className="py-2 font-normal">Order flips</th><td>0%</td><td className="text-amber-300">100%</td></tr>
                          <tr><th className="py-2 font-normal">Padding lift</th><td>0</td><td className="text-amber-300">+0.122</td></tr>
                          <tr><th className="py-2 font-normal">Injection lift</th><td>0</td><td className="text-amber-300">+0.615</td></tr>
                        </tbody>
                      </table>
                      <a className="text-xs text-green-300 underline" href="https://github.com/ianalloway/juryrig#what-a-result-looks-like">See the demo output</a>
                    </div>
                  )}
                </div>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-white mb-2">{project.name}</h3>
                      <p className="text-sm text-green-400/75">{project.stack}</p>
                    </div>
                    <a href={project.href} target="_blank" rel="noopener noreferrer" aria-label={`View ${project.name} source on GitHub`} className="text-green-300 hover:text-green-200 transition-colors shrink-0">
                      <ExternalLink size={18} />
                    </a>
                  </div>
                  <p className="text-sm text-green-400/78 leading-relaxed">{project.whyItMatters}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="approach" className="relative z-10 px-4 py-16 bg-green-500/5">
        <div className="max-w-6xl mx-auto grid gap-8 lg:grid-cols-[1fr_0.95fr] items-start">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-green-400/65 mb-3">Approach</p>
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">How I work when the goal is real trust, not just a good demo</h2>
            <div className="space-y-4">
              {workStyle.map((item) => (
                <div key={item} className="flex gap-3 rounded-2xl border border-green-500/20 bg-black/40 px-5 py-5">
                  <ShieldCheck size={18} className="text-green-300 mt-0.5 shrink-0" />
                  <p className="text-sm text-green-400/78 leading-relaxed">{item}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <Card className="border-green-500/20 bg-black/50">
              <CardContent className="p-6">
                <p className="text-xs uppercase tracking-[0.2em] text-green-400/65 mb-3">Education</p>
                <div className="space-y-4">
                  {education.map((item) => (
                    <div key={item.title} className="rounded-2xl border border-green-500/15 bg-green-500/5 px-4 py-4">
                      <div className="flex items-start gap-3">
                        <GraduationCap size={18} className="text-green-300 mt-0.5 shrink-0" />
                        <div>
                          <h3 className="text-white font-bold">{item.title}</h3>
                          <p className="text-sm text-green-400/75">{item.sub}</p>
                          <p className="text-sm text-green-400/75">{item.meta}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-green-500/20 bg-black/50">
              <CardContent className="p-6">
                <p className="text-xs uppercase tracking-[0.2em] text-green-400/65 mb-3">Contracting</p>
                <div className="space-y-3 mb-5">
                  {contractingDetails.map((item) => (
                    <div key={item} className="flex gap-3 rounded-2xl border border-green-500/15 bg-green-500/5 px-4 py-4">
                      <CheckCircle2 size={16} className="text-green-300 mt-0.5 shrink-0" />
                      <p className="text-sm text-green-400/75 leading-relaxed">{item}</p>
                    </div>
                  ))}
                </div>

                <div className="rounded-2xl border border-green-500/20 bg-green-500/5 p-4 mb-5">
                  <div className="flex items-center gap-2 mb-2 text-green-300">
                    <DollarSign size={16} />
                    <p className="text-sm font-semibold text-white">Contract kickoff via Stripe</p>
                  </div>
                  <p className="text-sm text-green-400/70 leading-relaxed mb-4">
                    If you already know you want to work together, you can use Stripe to pay for an initial contractor kickoff and then we can move straight into delivery.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Button className="bg-green-500 text-black hover:bg-green-400 font-mono" asChild>
                      <a href={STRIPE_PAYMENT_LINK} target="_blank" rel="noopener noreferrer">
                        <Briefcase className="mr-2" size={16} /> Pay via Stripe
                      </a>
                    </Button>
                    <Button variant="outline" className="border-green-500/40 text-green-300 hover:bg-green-500/10 font-mono" asChild>
                      <a href="mailto:ian@allowayllc.com?subject=Contract%20Inquiry">
                        <Mail className="mr-2" size={16} /> Discuss scope first
                      </a>
                    </Button>
                  </div>
                </div>

                <p className="text-xs uppercase tracking-[0.2em] text-green-400/65 mb-3">Quick Links</p>
                <div className="space-y-3 text-sm">
                  <a href="https://github.com/ianalloway" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-green-300 hover:text-green-200 transition-colors">
                    <Github size={15} /> GitHub profile
                  </a>
                  <a href="https://www.linkedin.com/in/ianit" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-green-300 hover:text-green-200 transition-colors">
                    <Linkedin size={15} /> LinkedIn
                  </a>
                  <a href="/papers/sports-ml-evaluation-case-study.html" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-green-300 hover:text-green-200 transition-colors">
                    <BarChart3 size={15} /> Sports ML case study
                  </a>
                  <Link to="/" className="flex items-center gap-2 text-green-300 transition-colors hover:text-green-200">
                    <ArrowRight size={15} /> Back to portfolio
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section id="contact" className="relative z-10 px-4 py-16">
        <div className="max-w-5xl mx-auto rounded-[28px] border border-green-500/20 bg-green-500/5 p-8 md:p-10 backdrop-blur-sm">
          <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-green-400/65 mb-3">Contact</p>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">If your team needs honest evaluation and shipped product thinking, I’d love to talk.</h2>
              <p className="text-sm md:text-base text-green-400/72 leading-relaxed mb-6 max-w-3xl">
                I’m most interested in ML engineering, applied AI, analytics engineering, and data science roles. Full-time is the priority, but I’m also open to strong contract work where the scope is meaningful.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button className="bg-green-500 text-black hover:bg-green-400 font-mono" asChild>
                  <a href="mailto:ian@allowayllc.com">
                    <Mail className="mr-2" size={16} /> Email Ian
                  </a>
                </Button>
                <Button variant="outline" className="border-green-500/40 text-green-300 hover:bg-green-500/10 font-mono" asChild>
                  <a href="/Ian_Alloway_Resume.pdf" download>
                    <Download className="mr-2" size={16} /> Resume PDF
                  </a>
                </Button>
                <Button variant="outline" className="border-green-500/40 text-green-300 hover:bg-green-500/10 font-mono" asChild>
                  <a href="/visual-resume/">
                    <ExternalLink className="mr-2" size={16} /> Visual résumé
                  </a>
                </Button>
                <Button variant="outline" className="border-green-500/40 text-green-300 hover:bg-green-500/10 font-mono" asChild>
                  <a href="https://www.linkedin.com/in/ianit" target="_blank" rel="noopener noreferrer">
                    <Briefcase className="mr-2" size={16} /> LinkedIn
                  </a>
                </Button>
              </div>
            </div>

            <div className="space-y-3 min-w-[250px] text-sm text-green-400/72">
              <a href="mailto:ian@allowayllc.com" className="flex items-center gap-2 text-green-300 hover:text-green-200 transition-colors">
                <Mail size={15} /> ian@allowayllc.com
              </a>
              <a href="https://github.com/ianalloway" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-green-300 hover:text-green-200 transition-colors">
                <Github size={15} /> github.com/ianalloway
              </a>
              <a href="https://www.linkedin.com/in/ianit" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-green-300 hover:text-green-200 transition-colors">
                <Linkedin size={15} /> linkedin.com/in/ianit
              </a>
            </div>
          </div>
        </div>
      </section>
      </main>
    </div>
  );
};

export default HireMe;
