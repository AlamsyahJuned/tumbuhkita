# TumbuhKita — Open Agentic Garden Planner

An open agentic website for Indonesian home growers, built for the
[Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/)
(deadline 11 January 2027, 16:00 UTC / 23:00 WIB).

Plan plantings for a small yard, balance compost from dry leaves and kitchen
waste, and estimate daily feed for Sangkuriang catfish. Use the page manually,
ask the assistant in English or Bahasa Indonesia, or let another agentic
website call this network.

## How it conforms to the Open Agentic Web MVP spec (profile 0.3)

- `agent-manifest.json` — public manifest: one network, `tumbuh_kita`,
  front agent `tumbuh_assistant`, BYOK router (visitor brings their own LLM
  key; the site owner pays nothing), closed peer policy.
- `tumbuh_kita.network.json` — the resolved, data-only agent network
  (source: `tumbuh_kita.hocon`). Three agents:
  - `tumbuh_assistant` (front) — reads the plan, starts a new plan, finalizes.
  - `crop_planner` — crop choice, planting estimates, plan add/remove.
  - `soil_pond_coach` — compost balancing and catfish feed estimates.
- `runtime/` — the reference browser runtime from
  [cognizant-ai-labs/agentic-web](https://github.com/cognizant-ai-labs/agentic-web)
  (`skills/agentify-website/runtime`, Apache-2.0, copied unchanged; see
  `runtime/README.md` and `LICENSE-APACHE-2.0.txt`). It runs the network in
  the visitor's browser and provides the chat plus the LLM/key settings
  interface (Otari, OpenRouter, Google AI Studio, Groq, Anthropic, and other
  OpenAI-compatible providers).
- Site actions (`site-actions.js`) expose the page's own calculators as
  `website_*` tools: `get_garden_state`, `estimate_planting`,
  `estimate_compost`, `estimate_fish_feed` (reads), `add_to_plan`,
  `remove_last_plan_item`, `start_new_plan` (writes), and `finalize_plan`
  (irreversible, so the browser asks the visitor to confirm first).
- `bridge/bridge-actions.js` shares only the four public reads with other
  agent sites (`callerOrigins: ["*"]`, they return public catalog data and
  estimates, never a visitor's plan). Writes stay on this page.
- `links.json`, `agent-mcp.json`, `.well-known/` — discovery files generated
  by the official build script. Do not edit generated files by hand; edit
  `tumbuh_kita.hocon` or `agent-manifest.json` and rebuild.

All numbers are planning estimates from stated spacing/rates, not guarantees.
The site does not sell inputs, diagnose disease from photos, give pesticide
dosages, or guarantee yield or income. No server, no tracking, no keys in
any published file.

## Run locally

```shell
# from a clone of cognizant-ai-labs/agentic-web, for the CORS-correct server:
node skills/agentify-website/scripts/serve_site.mjs <this-folder> --host 127.0.0.1 --port 8091
# then open http://127.0.0.1:8091/ and add your own LLM key in AI model settings
```

Any static server works for the page itself; the skill's server also sends
`Access-Control-Allow-Origin: *` on the public agent files so other agent
sites can call this one, as the spec requires.

## Rebuild and test

```shell
node <agentic-web>/skills/agentify-website/scripts/build_network.mjs tumbuh_kita.hocon --manifest agent-manifest.json
node <agentic-web>/skills/agentify-website/scripts/build_network.mjs tumbuh_kita.hocon --manifest agent-manifest.json --check
node --test "tests/*.test.mjs"
node <agentic-web>/conformance/check_site.mjs https://your-site.example/ --scripted-only
```

## Host it (free, static, HTTPS)

Deploy this folder as-is to GitHub Pages, Cloudflare Pages or Netlify.
Requirements: HTTPS, and `Access-Control-Allow-Origin: *` on
`agent-manifest.json`, `tumbuh_kita.network.json` and `links.json`
(`_headers` in this folder sets it on Cloudflare Pages/Netlify; GitHub Pages
sends it for static files). `.nojekyll` keeps `.well-known/` served on
GitHub Pages. The network URL other agents call is the deployed folder URL
plus `tumbuh_kita`, for example `https://you.github.io/tumbuhkita/tumbuh_kita`.

## License

Site code and content: open source for the challenge. The bundled `runtime/`
is Apache-2.0 from Cognizant AI Lab / nsdeploy (see `runtime/LICENSE.txt`).
