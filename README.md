# Souradeep Ghosh — Engineering portfolio

[**Live portfolio**](https://souradeep-engineering-portfolio.vercel.app/) · [GitHub](https://github.com/TopoVista) · [LeetCode](https://leetcode.com/u/IHihugfgUY/) · [Codeforces](https://codeforces.com/profile/ghshsour) · [LinkedIn](https://www.linkedin.com/in/souradeepgh608/)

A responsive engineering portfolio showcasing applied AI, backend systems, developer tooling, compilers, technical research and competitive programming. Designed for evidence-first case studies, recruiter review, accessible navigation and reduced-motion support.

## Featured work

The six project case studies connect a concrete user problem to the shipped workflow, a clickable source-linked workflow map and a separate deployment-level system design diagram, a project-specific interactive walkthrough, engineering tradeoffs, and actual app captures. Screenshot captions identify synthetic inputs, local verification, and benchmark data where relevant.

| Project | Engineering focus |
| --- | --- |
| [Hypothesis Evaluator](https://hypothesis-evaluator.vercel.app/) | Hypothesis scoring and evidence gaps, adapted from Agents4Science |
| [Agent Trace Inspector](https://agent-trace-inspector.vercel.app/) | Benchmark comparisons and trace inspection, adapted from ARGUS |
| [MetricTrace](https://github.com/TopoVista/Ask-Database-Analyst-Agent) | Reproducible database investigations, metric replay, versioned SQL, immutable data snapshots |
| [Base64-Ops](https://github.com/TopoVista/Base64-Ops) | Revision-aware CI investigation, evidence grounding, controlled fixes |
| [NanoPass](https://github.com/TopoVista/nano-pass-compiler) | Compiler passes, IR, CFG, SSA and LLVM workbench |
| [TrustLens](https://github.com/TopoVista/trustlens) | Document intelligence, retrieval and claim-level evidence |
| [Agentic AI design patterns](https://github.com/TopoVista/agentic-ai-design-patterns) | Workflow architecture, implementation examples and trade-offs |

The [Agentic AI Design Patterns exhibit](https://souradeep-engineering-portfolio.onrender.com/#agentic-patterns) pairs diagrams rendered from the repository’s Mermaid source with practical notes on routing, reflection, and human approval.

## Competitive programming

The live coding section reads ratings and accepted counts from Codeforces and LeetCode, and draws a calendar from the public GitHub contribution data. It refreshes every minute while the tab is visible and shows the last time it heard from each source. The Vercel deployment serves a same-origin API; the Render mirror reads that same API. Neither host requires a visitor login. Results reflect the upstream sources’ publishing times.

## Agensi usage

The marketplace panel checks the public Agensi creator page on load and once a minute while visible. It shows published listings, recorded uses/downloads and the five most-used listings. The Vercel API caches requests briefly, validates storefront totals against the cards and keeps the last verified figures during a short outage when available. The Render static mirror uses that same public API; no Agensi credentials are needed.

## Experience

Two AI engineering internships spanning full-stack delivery, backend and API integration, retrieval-driven systems, agent orchestration, applied ML experimentation and evaluation. Descriptions omit internal products and proprietary workflows.

## Run locally

```sh
python -m http.server 8000
node test-replay.cjs
```

Open http://localhost:8000. Static HTML, CSS and JavaScript; no backend or build step required. Render and Vercel configuration is included.

## Evidence and privacy

See [SOURCES.md](SOURCES.md) for provenance. Metrics are dated snapshots, not live counters. Employer confidentiality is respected; model-adaptation research is not represented as completed production fine-tuning.
