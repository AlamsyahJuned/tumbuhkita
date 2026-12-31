# Devpost draft — Open Agentic Web Challenge

Status: DRAFT ONLY. Not registered, not submitted. Deadline 11 Jan 2027 16:00 UTC (23:00 WIB).
Official page: https://cognizant-agenticweb.devpost.com/
Prizes: 1st $5,000 + $1,500 Otari credit, 2nd $3,000 + $750, 3rd $2,000 + $500 (cash, 3 winners).

## Project name
TumbuhKita — Open Agentic Garden Planner

## Tagline (elevator pitch)
Browser agents that help Indonesian home growers plan plantings, balance compost and feed catfish, callable by any other agentic website.

## Try it out (fill after deploy)
- Website: <PUBLIC_HTTPS_URL>
- Agent network: <PUBLIC_HTTPS_URL>tumbuh_kita
- Manifest: <PUBLIC_HTTPS_URL>agent-manifest.json
- Source repo: <GITHUB_REPO_URL>

## About the project (paste into Devpost "About")

### Inspiration
I garden at home in Indonesia: avocado, shallots, edamame, compost from dry leaves and kitchen waste, and Sangkuriang catfish. The questions are always the same. How many chili plants fit my yard? When do I harvest? My compost smells, what is missing? How much feed do 500 catfish need today? Generic chatbots guess. I wanted agents that answer from real calculators on a real page, in Bahasa Indonesia or English, and that other websites' agents can call too. That is exactly what the open agentic web makes possible.

### What it does
TumbuhKita is a working open agentic website with three browser agents. The front assistant delegates to a crop planner (six crops with spacing, sun, water and harvest windows; planting estimates with dated tasks; a visible plan the visitor builds and finalizes) and a soil-and-pond coach (compost balancing toward roughly two parts brown to one part green, and catfish feed estimates split into two meals). Every number comes from the site's own deterministic calculators, labelled as estimates. The agents decline what the site cannot do: selling inputs, diagnosing disease from photos, pesticide dosages, guaranteed yield or income.

### How we built it
Standard open web technologies only: HTML, CSS, JavaScript modules and JSON, hosted as static files. The agent network is authored as Neuro SAN-style HOCON (tumbuh_kita.hocon) and built with the official agentify-website build script into the resolved tumbuh_kita.network.json, agent-manifest.json, links.json, discovery files and the action bridge. The reference browser runtime runs the network in the visitor's browser with the visitor's own LLM key (BYOK: Otari, OpenRouter, Google AI Studio, Groq, Anthropic and other OpenAI-compatible providers), so the site owner pays nothing for model calls. The page's calculators are exposed as website_* site actions; reads and reversible writes run directly, while finalizing a plan is irreversible and the browser asks the visitor to confirm. Other agentic websites can call this network: the bridge shares only the four public reads (catalog and estimates) with any caller, and writes stay on this page with the visitor.

### Challenges we ran into
Keeping agents grounded. The fix was structural: agents never compute plant counts, dates or feed amounts themselves; they must call the site actions, and the instructions say estimates are estimates. Input the site refuses (unknown crop, stale plan version, finalizing an empty plan) returns a plain reason the agent relays instead of inventing a workaround.

### Accomplishments that we're proud of
A complete, conforming agentic website with no server and no tracking: manifest, resolved network JSON, browser runtime, chat and key-settings interface, cross-site bridge, and a manual UI that shares the exact same code as the agents. The official build check passes and the Stage 1 conformance file checks pass locally (see TEST-RESULTS.md in the repo).

### What we learned
The agent network as published data is the product. Once the network, actions and bridge exist, the same capability works for a human on the page, for the site's own assistant, and for an agent on a completely different website, without any of them sharing keys or private data.

### What's next for TumbuhKita
More crops and regional planting calendars, a partner link to a weather agentic website (with visitor consent), and listing in the agentic websites directory so other networks can discover it.

## Built with
HTML, CSS, JavaScript, JSON, Neuro SAN HOCON, Open Agentic Web MVP spec 0.3, Cognizant AI Lab reference browser runtime (Apache-2.0), Mozilla Otari (default BYOK router), GitHub Pages (static HTTPS hosting).

## Screenshots to upload
- screenshots/tumbuhkita-home.png (hero, crops, planner)
- screenshots/tumbuhkita-assistant.png (chat + AI model settings / BYOK)
- Optional after deploy: a live chat answer screenshot with Alam's own key.

## Video
Public YouTube link, under 2 minutes, Alam explaining in his own voice (not AI generated). Script: submission/VIDEO-SCRIPT.md.

## Otari fields (only if Alam uses an Otari account/key for the demo)
- Email on Otari account: <fill only if used>
- Problem faced with Otari, one or two sentences: <fill only if used, from real experience; do not invent>
If Otari was not used, leave these blank. The default router in the manifest points at Otari for visitors who bring an Otari key; that alone is not "using Otari" as the entrant.

## Optional: tools shared with the community
The crop/compost/feed calculators and the bilingual grounding instructions are in the open repo for other agentic websites to reuse or call through the bridge.
