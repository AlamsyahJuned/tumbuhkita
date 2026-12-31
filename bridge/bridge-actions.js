// Reads TumbuhKita shares with other agent sites through its action bridge.
// These return only public catalog data and calculator estimates, never a
// visitor's plan, so any site may call them ("*"). Writes are not shared:
// adding to a plan and finalizing stay on this site's own page, with the
// visitor present. The bridge frame has no page, so a fresh GardenPage is
// used; script.js touches no DOM at import time.
import { GardenPage } from "../script.js";

const page = new GardenPage();
const EVERY_SITE = ["*"];

function read(name, description, properties, required, execute) {
  return {
    name, description, effect: "read", availability: "bridge", callerOrigins: EVERY_SITE,
    inputSchema: { type: "object", additionalProperties: false, properties, ...(required.length ? { required } : {}) },
    execute,
  };
}
const cropField = { type: "string", enum: page.cropIds(), description: "Crop id from website_get_garden_state." };

class BridgeActions {
  static registerActions(actions) {
    actions.register(read(
      "get_garden_state",
      "Read TumbuhKita's public crop catalog (spacing, sun, harvest days, water), today's date, and what the site cannot do. The plan shown is empty: a visitor's own plan lives on TumbuhKita's page, not here.",
      {}, [], () => page.getState()));
    actions.register(read(
      "estimate_planting",
      "Estimate how many plants fit an area for one TumbuhKita crop, with harvest window and dated tasks. Changes nothing.",
      { cropId: cropField, areaM2: { type: "number", minimum: 0.1, maximum: 10000 }, startDate: { type: "string", format: "date" } },
      ["cropId", "areaM2"], (args) => page.estimatePlanting(args)));
    actions.register(read(
      "estimate_compost",
      "Balance home compost from kilograms of green and brown material toward a roughly 2-to-1 brown-to-green mix, with steps. Changes nothing.",
      { greenKg: { type: "number", minimum: 0, maximum: 10000 }, brownKg: { type: "number", minimum: 0, maximum: 10000 } },
      ["greenKg", "brownKg"], (args) => page.estimateCompost(args)));
    actions.register(read(
      "estimate_fish_feed",
      "Estimate daily feed for Sangkuriang catfish from fish count and average weight in grams, split into two meals. Changes nothing.",
      { fishCount: { type: "integer", minimum: 1, maximum: 1000000 }, avgWeightG: { type: "number", minimum: 1, maximum: 10000 }, feedingRatePercent: { type: "number", minimum: 1, maximum: 5 } },
      ["fishCount", "avgWeightG"], (args) => page.estimateFishFeed(args)));
  }
}

export const registerActions = BridgeActions.registerActions;
