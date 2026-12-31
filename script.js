// TumbuhKita page logic. The manual UI, the agent actions (site-actions.js)
// and the cross-site bridge (bridge/bridge-actions.js) all call these same
// methods, so there is one set of rules. No DOM is touched at import time,
// which lets the bridge frame and Node tests import this module safely.

export const CROPS = [
  { id: "chili", nameEn: "Bird's eye chili", nameId: "Cabai rawit", spacingCm: 50, sunHours: 6, harvestDays: [75, 90], water: "Keep soil evenly moist, not waterlogged", difficulty: "medium" },
  { id: "tomato", nameEn: "Tomato", nameId: "Tomat", spacingCm: 60, sunHours: 6, harvestDays: [70, 85], water: "Deep watering at the base, keep leaves dry", difficulty: "medium" },
  { id: "shallot", nameEn: "Shallot", nameId: "Bawang merah", spacingCm: 15, sunHours: 6, harvestDays: [55, 70], water: "Light daily watering, reduce near harvest", difficulty: "easy" },
  { id: "edamame", nameEn: "Edamame", nameId: "Edamame", spacingCm: 25, sunHours: 6, harvestDays: [75, 90], water: "Moist soil, especially while pods fill", difficulty: "easy" },
  { id: "kangkung", nameEn: "Water spinach", nameId: "Kangkung", spacingCm: 10, sunHours: 5, harvestDays: [25, 35], water: "Very moist soil, tolerates wet beds", difficulty: "easy" },
  { id: "pakcoy", nameEn: "Pak choi", nameId: "Pakcoy", spacingCm: 20, sunHours: 5, harvestDays: [30, 40], water: "Consistent moisture, shade cloth in extreme heat", difficulty: "easy" },
];

const LIMITS = {
  maxAreaM2: 10000,
  maxPlanItems: 12,
  note: "Plant counts, harvest windows, compost and feed amounts are planning estimates from the spacing and rates shown, not guarantees. Local soil, seed variety and weather change results.",
  cannot: [
    "sell seeds, fertilizer or fish feed",
    "diagnose plant disease from a photo",
    "give pesticide dosage advice",
    "guarantee yield, prices or income",
    "book a gardener or delivery",
  ],
};

function addDays(isoDate, days) {
  const d = new Date(isoDate + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
function isValidDate(s) {
  return typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s + "T00:00:00Z"));
}
function round(n, places = 2) {
  const f = 10 ** places;
  return Math.round(n * f) / f;
}

export class GardenPage {
  constructor() {
    this.plan = [];
    this.version = 0;
    this.finalized = null;
  }
  today() {
    return new Date().toISOString().slice(0, 10);
  }
  cropIds() {
    return CROPS.map((c) => c.id);
  }
  crop(id) {
    return CROPS.find((c) => c.id === id) || null;
  }
  getState() {
    return {
      ok: true,
      site: "TumbuhKita",
      today: this.today(),
      crops: CROPS,
      plan: this.plan,
      planVersion: this.version,
      finalizedPlan: this.finalized,
      limits: LIMITS,
    };
  }
  estimatePlanting(args = {}) {
    const crop = this.crop(args.cropId);
    if (!crop) return { ok: false, field: "cropId", reason: `Unknown crop. Choose one of: ${this.cropIds().join(", ")}.` };
    const area = Number(args.areaM2);
    if (!Number.isFinite(area) || area <= 0 || area > LIMITS.maxAreaM2)
      return { ok: false, field: "areaM2", reason: `Area must be between 0.1 and ${LIMITS.maxAreaM2} square metres.` };
    const startDate = args.startDate || this.today();
    if (!isValidDate(startDate)) return { ok: false, field: "startDate", reason: "Start date must be YYYY-MM-DD." };
    const spacingM = crop.spacingCm / 100;
    // 15% extra ground for paths and bed edges.
    const plants = Math.max(1, Math.floor(area / (spacingM * spacingM * 1.15)));
    return {
      ok: true,
      crop: crop.nameEn,
      cropId: crop.id,
      areaM2: area,
      startDate,
      spacingCm: crop.spacingCm,
      estimatedPlants: plants,
      sunHoursPerDay: crop.sunHours,
      water: crop.water,
      harvestWindow: { earliest: addDays(startDate, crop.harvestDays[0]), latest: addDays(startDate, crop.harvestDays[1]), days: crop.harvestDays },
      tasks: [
        { date: startDate, task: "Prepare bed with finished compost, then sow or transplant" },
        { date: addDays(startDate, 3), task: "Check soil moisture and seedling survival, fill gaps" },
        { date: addDays(startDate, 14), task: "Side-dress with compost, mulch bare soil" },
        { date: addDays(startDate, 28), task: "Inspect leaf undersides for pests, remove damaged leaves by hand" },
        { date: addDays(startDate, crop.harvestDays[0]), task: "Start checking for harvest readiness" },
      ],
      estimateNote: LIMITS.note,
    };
  }
  estimateCompost(args = {}) {
    const green = Number(args.greenKg);
    const brown = Number(args.brownKg);
    if (!Number.isFinite(green) || green < 0 || green > 10000) return { ok: false, field: "greenKg", reason: "Green material must be 0 to 10000 kg." };
    if (!Number.isFinite(brown) || brown < 0 || brown > 10000) return { ok: false, field: "brownKg", reason: "Brown material must be 0 to 10000 kg." };
    if (green === 0 && brown === 0) return { ok: false, field: "greenKg", reason: "Add at least some green or brown material." };
    // Rough home-compost target: about 2 parts brown to 1 part green by loose volume.
    // Kilograms are used here as a practical proxy and labelled as such.
    const addBrownKg = round(Math.max(0, green * 2 - brown));
    const addGreenKg = round(Math.max(0, brown / 2 - green));
    return {
      ok: true,
      greenKg: green,
      brownKg: brown,
      targetRatio: "about 2 parts brown (dry leaves, straw, shredded cardboard) to 1 part green (kitchen scraps, fresh grass) by loose volume; kilograms here are a rough proxy",
      addBrownKg,
      addGreenKg,
      balanced: addBrownKg === 0 && addGreenKg === 0,
      steps: [
        "Chop material small, layer brown and green, finish with a brown layer on top",
        "Keep as moist as a wrung-out sponge; cover from heavy rain",
        "Turn once a week; add browns if it smells, add greens or water if nothing happens",
        "Roughly ready in 6 to 10 weeks when dark, crumbly and earthy smelling",
      ],
      estimateNote: LIMITS.note,
    };
  }
  estimateFishFeed(args = {}) {
    const count = Number(args.fishCount);
    const avg = Number(args.avgWeightG);
    const rate = args.feedingRatePercent === undefined ? 3 : Number(args.feedingRatePercent);
    if (!Number.isInteger(count) || count <= 0 || count > 1000000) return { ok: false, field: "fishCount", reason: "Fish count must be a whole number from 1 to 1000000." };
    if (!Number.isFinite(avg) || avg <= 0 || avg > 10000) return { ok: false, field: "avgWeightG", reason: "Average fish weight must be 1 to 10000 grams." };
    if (!Number.isFinite(rate) || rate < 1 || rate > 5) return { ok: false, field: "feedingRatePercent", reason: "Feeding rate must be 1 to 5 percent of body weight per day." };
    const biomassKg = round((count * avg) / 1000);
    const dailyFeedG = Math.round(count * avg * (rate / 100));
    return {
      ok: true,
      fish: "Sangkuriang catfish (lele)",
      fishCount: count,
      avgWeightG: avg,
      biomassKg,
      feedingRatePercent: rate,
      dailyFeedG,
      perMealG: Math.round(dailyFeedG / 2),
      mealsPerDay: 2,
      guidance: "Split into two meals. If feed is left after about 10 minutes, reduce the next meal; re-weigh a sample of fish every two weeks and recalculate.",
      estimateNote: LIMITS.note,
    };
  }
  addToPlan(args = {}) {
    if (this.finalized) return { ok: false, field: "plan", reason: "This plan is finalized. Start a new plan first." };
    if (this.plan.length >= LIMITS.maxPlanItems) return { ok: false, field: "plan", reason: `A plan holds at most ${LIMITS.maxPlanItems} plantings.` };
    const estimate = this.estimatePlanting(args);
    if (!estimate.ok) return estimate;
    const item = { cropId: estimate.cropId, crop: estimate.crop, areaM2: estimate.areaM2, startDate: estimate.startDate, estimatedPlants: estimate.estimatedPlants, harvestWindow: estimate.harvestWindow };
    this.plan.push(item);
    this.version += 1;
    return { ok: true, added: item, plan: this.plan, planVersion: this.version };
  }
  removeLastPlanItem() {
    if (this.finalized) return { ok: false, field: "plan", reason: "This plan is finalized. Start a new plan first." };
    if (!this.plan.length) return { ok: false, field: "plan", reason: "The plan is empty, there is nothing to remove." };
    const removed = this.plan.pop();
    this.version += 1;
    return { ok: true, removed, plan: this.plan, planVersion: this.version };
  }
  checkFinalize(args = {}) {
    if (this.finalized) return { ok: false, field: "plan", reason: "This plan is already finalized." };
    if (!this.plan.length) return { ok: false, field: "plan", reason: "Add at least one planting before finalizing." };
    const name = typeof args.gardenerName === "string" ? args.gardenerName.trim() : "";
    if (!name || name.length > 80) return { ok: false, field: "gardenerName", reason: "Give the gardener's name (up to 80 characters)." };
    if (args.expectedVersion !== this.version)
      return { ok: false, field: "expectedVersion", reason: `The plan changed since it was read (now version ${this.version}). Read the state again and confirm the current plan.` };
    return { ok: true, gardenerName: name, items: this.plan.length, totalAreaM2: round(this.plan.reduce((s, i) => s + i.areaM2, 0)), totalPlants: this.plan.reduce((s, i) => s + i.estimatedPlants, 0) };
  }
  finalizePlan(args = {}) {
    const check = this.checkFinalize(args);
    if (!check.ok) return check;
    const seed = JSON.stringify(this.plan) + check.gardenerName + this.version;
    let hash = 0;
    for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
    this.finalized = {
      code: "TK-" + hash.toString(36).toUpperCase().padStart(6, "0").slice(0, 6),
      gardenerName: check.gardenerName,
      finalizedOn: this.today(),
      items: [...this.plan],
      totalAreaM2: check.totalAreaM2,
      totalPlants: check.totalPlants,
      note: "A planning commitment card kept in this browser tab only. Nothing is ordered, paid or sent anywhere.",
    };
    this.version += 1;
    return { ok: true, finalizedPlan: this.finalized, planVersion: this.version };
  }
  startNewPlan() {
    this.plan = [];
    this.finalized = null;
    this.version += 1;
    return { ok: true, plan: this.plan, planVersion: this.version };
  }
}

export class App {
  static page = new GardenPage();
}

// ---- Manual UI (browser only; guarded so bridge/tests can import) ----
function el(id) { return document.getElementById(id); }
function show(id, data) {
  const node = el(id);
  if (node) node.textContent = typeof data === "string" ? data : JSON.stringify(data, null, 2);
}
function renderPlan() {
  const state = App.page.getState();
  const list = el("plan-list");
  if (list) {
    list.innerHTML = "";
    if (!state.plan.length) list.innerHTML = "<li>No plantings yet. Add one above, or ask the assistant.</li>";
    for (const item of state.plan) {
      const li = document.createElement("li");
      li.textContent = `${item.crop} · ${item.areaM2} m² · about ${item.estimatedPlants} plants · start ${item.startDate} · harvest ${item.harvestWindow.earliest} to ${item.harvestWindow.latest}`;
      list.append(li);
    }
  }
  const fin = el("finalized");
  if (fin) fin.textContent = state.finalizedPlan ? `Finalized ${state.finalizedPlan.code} for ${state.finalizedPlan.gardenerName} on ${state.finalizedPlan.finalizedOn}. ${state.finalizedPlan.note}` : "";
  const ver = el("plan-version");
  if (ver) ver.textContent = String(state.planVersion);
}

if (typeof document !== "undefined" && document.getElementById("crop-grid")) {
  const grid = el("crop-grid");
  for (const crop of CROPS) {
    const card = document.createElement("article");
    card.className = "crop-card";
    card.innerHTML = `<h3>${crop.nameEn}</h3><p class="id-name">${crop.nameId}</p><ul>
      <li>Spacing ${crop.spacingCm} cm</li><li>Sun ${crop.sunHours}+ hours/day</li>
      <li>Harvest ${crop.harvestDays[0]}-${crop.harvestDays[1]} days</li><li>${crop.water}</li></ul>`;
    grid.append(card);
  }
  const select = el("crop-select");
  for (const crop of CROPS) {
    const opt = document.createElement("option");
    opt.value = crop.id;
    opt.textContent = `${crop.nameEn} (${crop.nameId})`;
    select.append(opt);
  }
  el("start-date").value = App.page.today();
  el("estimate-btn").addEventListener("click", () => {
    show("estimate-out", App.page.estimatePlanting({ cropId: select.value, areaM2: Number(el("area").value), startDate: el("start-date").value }));
  });
  el("add-btn").addEventListener("click", () => {
    show("estimate-out", App.page.addToPlan({ cropId: select.value, areaM2: Number(el("area").value), startDate: el("start-date").value }));
    renderPlan();
  });
  el("compost-btn").addEventListener("click", () => {
    show("compost-out", App.page.estimateCompost({ greenKg: Number(el("green").value), brownKg: Number(el("brown").value) }));
  });
  el("fish-btn").addEventListener("click", () => {
    show("fish-out", App.page.estimateFishFeed({ fishCount: Number(el("fish-count").value), avgWeightG: Number(el("fish-weight").value) }));
  });
  el("remove-btn").addEventListener("click", () => { show("plan-out", App.page.removeLastPlanItem()); renderPlan(); });
  el("new-btn").addEventListener("click", () => { show("plan-out", App.page.startNewPlan()); renderPlan(); });
  el("finalize-btn").addEventListener("click", () => {
    const ok = window.confirm("Finalize this plan? It locks in this tab. You can start a new plan afterwards.");
    if (!ok) return;
    show("plan-out", App.page.finalizePlan({ gardenerName: el("gardener-name").value, expectedVersion: App.page.version }));
    renderPlan();
  });
  renderPlan();
}
