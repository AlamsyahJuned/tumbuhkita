# Local test results, 31 Dec 2026

Environment: Node v24.22.1, site served locally on http://127.0.0.1:8091/
with the official skill server (sends Access-Control-Allow-Origin: *).
Official repo cloned read-only for build/conformance tools:
cognizant-ai-labs/agentic-web (main, commit 9211d76 per GitHub page).

## 1. Official network build
`node skills/agentify-website/scripts/build_network.mjs tumbuh_kita.hocon --manifest agent-manifest.json`
Result: OK, no errors or warnings. 3 agents, 8 website tools.
Wrote tumbuh_kita.network.json, agent-mcp.json, .well-known/nsdeploy.json,
.well-known/nsdeploy-agent.json, bridge/action-bridge.html, bridge/agent-manifest.json.
`--check` rerun: all generated files up to date.

## 2. Unit tests
`node --test "tests/*.test.mjs"` — 8 tests, 8 pass, 0 fail.
Covers deterministic planting estimate (10 m2 chili = 34 plants, harvest
2027-03-31 to 2027-04-15 from 2027-01-15), refusal of bad input with no
state change, compost balancer (5 kg green + 4 kg brown, add 6 kg brown),
catfish feed (500 fish x 100 g = 1500 g/day, 750 g per meal), plan
lifecycle (stale-version finalize refused, finalize locks, new plan resets),
site actions matching manifest agentTools with exactly one irreversible
action, bridge sharing only 4 public reads to every site, and the published
network having 3 agents with no placeholders or secrets.

## 3. Official Stage 1 conformance check (local)
`node conformance/check_site.mjs http://127.0.0.1:8091/ --local-site --scripted-only --chrome <chromium>`
File checks: ALL PASS (S1, M1-M5, L1, N1-N12, F1, R1). Only warning: S2,
http on this computer is fine for testing, the published site must use https.
Page check: could not run in this VM. Chrome's sandbox cannot start here
(root user, then SIGTRAP as nobody even with CHROME_DEVEL_SANDBOX). The
checker itself says this is a problem in the check, not in the site.
So local result is "files meet Stage 1 criteria, page check unfinished",
not a full PASS. Rerun the same command against the public HTTPS URL after
deploy, ideally on a machine where Chrome sandbox works, before submitting.

## 4. Browser smoke test (headless Chromium, own site)
- screenshots/tumbuhkita-home.png: hero, 6 crop cards, planner form render.
- screenshots/tumbuhkita-assistant.png: the runtime boots, chat input and
  AI model settings (BYOK: Connect with Otari / OpenRouter, API key field)
  render. No key was entered, so no live model answer was tested locally.
  Alam should test one real question with his own key after deploy, and
  again while recording the video.

## Not tested locally
- Live LLM answer quality (needs Alam's own key, by design).
- Cross-site call from a second agentic website (bridge reads are unit
  tested; a real partner call needs the public HTTPS URL).
- Public CORS/HTTPS (depends on the host; _headers included for
  Cloudflare Pages/Netlify, .nojekyll for GitHub Pages).
