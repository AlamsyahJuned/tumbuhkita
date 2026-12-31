import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { GardenPage, CROPS } from "../script.js";
import { registerActions } from "../site-actions.js";
import { registerActions as registerBridge } from "../bridge/bridge-actions.js";

test("planting estimate is deterministic and dated", () => {
  const page = new GardenPage();
  const r = page.estimatePlanting({ cropId: "chili", areaM2: 10, startDate: "2027-01-15" });
  assert.equal(r.ok, true);
  assert.equal(r.estimatedPlants, 34); // floor(10 / (0.5^2 * 1.15))
  assert.equal(r.harvestWindow.earliest, "2027-03-31");
  assert.equal(r.harvestWindow.latest, "2027-04-15");
  assert.equal(r.tasks.length, 5);
});

test("bad input is refused without state change", () => {
  const page = new GardenPage();
  assert.equal(page.estimatePlanting({ cropId: "durian", areaM2: 10 }).ok, false);
  assert.equal(page.estimatePlanting({ cropId: "chili", areaM2: -1 }).ok, false);
  assert.equal(page.estimatePlanting({ cropId: "chili", areaM2: 10, startDate: "15-01-2027" }).ok, false);
  assert.equal(page.addToPlan({ cropId: "nope", areaM2: 1 }).ok, false);
  assert.equal(page.plan.length, 0);
  assert.equal(page.version, 0);
});

test("compost balancer asks for browns when greens dominate", () => {
  const page = new GardenPage();
  const r = page.estimateCompost({ greenKg: 5, brownKg: 4 });
  assert.equal(r.ok, true);
  assert.equal(r.addBrownKg, 6);
  assert.equal(r.addGreenKg, 0);
  assert.equal(page.estimateCompost({ greenKg: 0, brownKg: 0 }).ok, false);
});

test("catfish feed estimate", () => {
  const page = new GardenPage();
  const r = page.estimateFishFeed({ fishCount: 500, avgWeightG: 100 });
  assert.equal(r.biomassKg, 50);
  assert.equal(r.dailyFeedG, 1500);
  assert.equal(r.perMealG, 750);
  assert.equal(page.estimateFishFeed({ fishCount: 0, avgWeightG: 100 }).ok, false);
});

test("plan lifecycle: add, stale finalize refused, finalize locks, new plan resets", () => {
  const page = new GardenPage();
  assert.equal(page.finalizePlan({ gardenerName: "Alam", expectedVersion: 0 }).ok, false);
  const added = page.addToPlan({ cropId: "kangkung", areaM2: 4, startDate: "2027-01-15" });
  assert.equal(added.ok, true);
  assert.equal(page.finalizePlan({ gardenerName: "Alam", expectedVersion: 0 }).ok, false); // stale
  const fin = page.finalizePlan({ gardenerName: "Alam", expectedVersion: page.version });
  assert.equal(fin.ok, true);
  assert.match(fin.finalizedPlan.code, /^TK-[0-9A-Z]{6}$/);
  assert.equal(page.addToPlan({ cropId: "pakcoy", areaM2: 2 }).ok, false); // locked
  page.startNewPlan();
  assert.equal(page.plan.length, 0);
  assert.equal(page.finalized, null);
});

test("site actions match manifest agentTools, one irreversible", () => {
  const manifest = JSON.parse(readFileSync(new URL("../agent-manifest.json", import.meta.url)));
  const registered = [];
  registerActions({ register: (d) => registered.push(d) });
  assert.deepEqual(registered.map((d) => d.name).sort(), [...manifest.actions.agentTools].sort());
  assert.deepEqual(registered.filter((d) => d.effect === "irreversible").map((d) => d.name), ["finalize_plan"]);
  for (const d of registered) assert.ok(d.description.length > 40, d.name);
});

test("bridge shares only public reads, to every site", () => {
  const registered = [];
  registerBridge({ register: (d) => registered.push(d) });
  assert.deepEqual(registered.map((d) => d.name).sort(),
    ["estimate_compost", "estimate_fish_feed", "estimate_planting", "get_garden_state"]);
  for (const d of registered) {
    assert.equal(d.effect, "read");
    assert.deepEqual(d.callerOrigins, ["*"]);
  }
});

test("published network: 3 agents, front agent, no secrets, no placeholders", () => {
  const network = JSON.parse(readFileSync(new URL("../tumbuh_kita.network.json", import.meta.url)));
  const agents = network.tools.filter((t) => !t.toolbox && !t.class);
  assert.deepEqual(agents.map((a) => a.name), ["tumbuh_assistant", "crop_planner", "soil_pond_coach"]);
  const manifest = JSON.parse(readFileSync(new URL("../agent-manifest.json", import.meta.url)));
  assert.equal(manifest.networks[0].front_man, "tumbuh_assistant");
  const raw = JSON.stringify(network) + JSON.stringify(manifest);
  assert.ok(!/TODO|<[a-z_]+>|sk-[A-Za-z0-9]{16,}|otk_[A-Za-z0-9]/.test(raw));
  assert.equal(CROPS.length, 6);
});
