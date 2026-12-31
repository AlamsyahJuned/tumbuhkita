// Registers TumbuhKita's operations with the agent runtime.
// Only names in agent-manifest.json actions.agentTools become model tools,
// called website_<name>. Each wraps the same GardenPage method the manual
// UI uses; no business rules are copied here.
import { App } from "./script.js";

const cropField = () => ({
  type: "string",
  enum: App.page.cropIds(),
  description: "Crop id from website_get_garden_state.",
});
const areaField = { type: "number", minimum: 0.1, maximum: 10000, description: "Planting area in square metres." };
const dateField = { type: "string", format: "date", description: "Start date YYYY-MM-DD. Use today's date from website_get_garden_state when the visitor says today." };

function action(name, description, effect, properties, required, execute) {
  return {
    name, description, effect,
    inputSchema: { type: "object", additionalProperties: false, properties, ...(required.length ? { required } : {}) },
    execute,
  };
}

class SiteActions {
  static registerActions(actions) {
    actions.register(action(
      "get_garden_state",
      "Read the crop catalog (spacing, sun, harvest days, water), today's date, the visitor's current plan with its version, any finalized plan, and what this site cannot do. Call it before answering about crops or the plan, and again in each turn that needs it.",
      "read", {}, [], () => App.page.getState()));

    actions.register(action(
      "estimate_planting",
      "Estimate how many plants fit an area for one crop, with harvest window and dated tasks. Changes nothing. Call website_get_garden_state first for crop ids and today's date.",
      "read", { cropId: cropField(), areaM2: areaField, startDate: dateField },
      ["cropId", "areaM2"], (args) => App.page.estimatePlanting(args)));

    actions.register(action(
      "estimate_compost",
      "Balance home compost: given kilograms of green material (kitchen scraps, fresh grass) and brown material (dry leaves, straw, cardboard), say how much of each to add toward a roughly 2-to-1 brown-to-green mix, with steps. Changes nothing.",
      "read",
      { greenKg: { type: "number", minimum: 0, maximum: 10000, description: "Kilograms of green material." },
        brownKg: { type: "number", minimum: 0, maximum: 10000, description: "Kilograms of brown material." } },
      ["greenKg", "brownKg"], (args) => App.page.estimateCompost(args)));

    actions.register(action(
      "estimate_fish_feed",
      "Estimate daily feed for Sangkuriang catfish from fish count and average weight in grams, split into two meals. Changes nothing.",
      "read",
      { fishCount: { type: "integer", minimum: 1, maximum: 1000000, description: "Number of fish." },
        avgWeightG: { type: "number", minimum: 1, maximum: 10000, description: "Average weight of one fish in grams." },
        feedingRatePercent: { type: "number", minimum: 1, maximum: 5, description: "Optional percent of body weight per day, default 3." } },
      ["fishCount", "avgWeightG"], (args) => App.page.estimateFishFeed(args)));

    actions.register(action(
      "add_to_plan",
      "Add one planting to the visitor's visible plan on this page. Call only when the visitor asks to add or plan it. Returns the updated plan and version. Does not finalize anything.",
      "write", { cropId: cropField(), areaM2: areaField, startDate: dateField },
      ["cropId", "areaM2"], (args) => App.page.addToPlan(args)));

    actions.register(action(
      "remove_last_plan_item",
      "Remove the most recently added planting from the visitor's plan. Call only when the visitor asks to remove or undo the last planting.",
      "write", {}, [], () => App.page.removeLastPlanItem()));

    actions.register(action(
      "start_new_plan",
      "Clear the plan and any finalized plan so the visitor can start again. Call only when the visitor asks to start over.",
      "write", {}, [], () => App.page.startNewPlan()));

    actions.register(action(
      "finalize_plan",
      "Finalize the visitor's current plan into a locked commitment card with a plan code, kept in this browser tab only; nothing is ordered or paid. First ask for the gardener's name. In the turn you call it, first call website_get_garden_state and use its current planVersion as expectedVersion. The browser asks the visitor to confirm before it runs.",
      "irreversible",
      { gardenerName: { type: "string", minLength: 1, maxLength: 80, description: "The gardener's name the visitor gave." },
        expectedVersion: { type: "integer", minimum: 0, description: "The latest planVersion read this turn." } },
      ["gardenerName", "expectedVersion"], (args) => App.page.finalizePlan(args)));
  }
}

export const registerActions = SiteActions.registerActions;
