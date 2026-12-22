import { EXPERIMENTS } from "./experiments";

export type PageSeo = { title: string; description?: string };

/**
 * SEO for the routes that are not experiments. App.tsx uses it for the live
 * <head>, and scripts/prerender.mjs bakes the same tags into each route's
 * static HTML so link previews work without JavaScript.
 */
export const PAGE_SEO: Record<string, PageSeo> = {
  "/now": { title: "Now" },
  "/hireme": { title: "Hire Me" },
  "/monogram": { title: "Monogram — ASCII landing page", description: "Ian Alloway’s portfolio as a terminal: a 3D monogram rendered live as shape-aware ASCII, with work, lab sketches and a contact prompt." },
  "/toolkit": { title: "Toolkit — Sports analytics & OSS", description: "Public index of Ian Alloway’s sports ML stack, odds utilities, reporting tools, and GitHub repos — solvent-agent, ai-advantage, nba-ratings, kelly-js, juryrig, and more." },
  "/demos": { title: "Live Demos — SOLVENT, Juryrig, sports ML", description: "Explore Ian Alloway’s Hugging Face Spaces for SOLVENT, Juryrig, browser agent benchmarks, and NBA predictions, alongside the Kelly calculator and AI Advantage." },
  "/bots": { title: "How to Start the Bots — SOLVENT, juryrig, OpenClaw skills", description: "Copy-paste commands to run SOLVENT, juryrig, and OpenClaw agent skills locally. No API keys needed for the SOLVENT demo." },
  "/lab": { title: `Lab — ${EXPERIMENTS.length} interactive experiments`, description: "Every interactive experiment on ianalloway.xyz in one index: an LLM-judge audit, Kelly and CLV tools, ML and statistics you can watch converge, algorithms, systems internals, physics simulations and generative systems. All client-side, all from scratch." },
};
