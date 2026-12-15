/**
 * Every gameplay tuning value, in metres, seconds and dollars.
 * Starting values come from the prototype (prototype/config.js), which was played and found fun.
 */
export const DEFAULT_TUNING = {
  // Physics
  gravity: 20, // m/s² downwards
  airDrag: 0.0009, // a = -k·v·|v|
  restitution: 0.42, // share of vertical speed kept on a bounce
  groundKeep: 0.82, // share of forward speed kept on a bounce
  minBounce: 3, // m/s: slower impacts stop bouncing and slide
  slideFriction: 9, // m/s² while sliding
  stopSpeed: 0.4, // m/s: below this the run ends
  hardImpact: 6, // m/s: from here an impact hurts (stars, "AÏE !")
  bumpImpact: 12, // m/s: from here an impact leaves a bump that stays between runs

  // Launchers: the finger aims (angle), the gauge runs while it is down, letting go sets the power
  batSpeed: 32, // m/s at a full gauge, before upgrades
  golfSpeed: 46,
  grannySpeed: 54,
  tennisSpeed: 62,
  strongmanSpeed: 72,
  catapultSpeed: 84,
  craneSpeed: 98,
  gaugePeriod: 1.1, // s for the power gauge to go up and back
  angleMin: 10, // degrees
  angleMax: 75,
  startAngle: 35, // degrees the aim arrow shows before the first touch
  minHold: 0.12, // s: a shorter touch is taken as a slip and launches nothing
  sweetSpot: 0.9, // gauge share above which the hit is PARFAIT
  perfectBonus: 1.08, // speed multiplier on a PARFAIT
  powerFloor: 0.35, // share of the speed an empty gauge still gives
  swingDelay: 0.14, // s between letting go and the pigeon leaving

  // Goal
  finishDistance: 5000, // m to the funfair

  // Money
  moneyPerMeter: 0.5,
  coinValue: 5,
  recordBonus: 0.5, // $ per metre beyond the old record

  // Gadgets in flight
  chargeKickX: 9, // m/s forwards per confetti shot
  chargeKickY: 15, // m/s upwards per confetti shot
  glideSink: 3, // m/s fall speed under the glider
  glideBoost: 2, // m/s² forwards while gliding
  glideMinHeight: 1.5, // m: no gliding below this

  // Launcher prices: about five runs with the previous one
  golfPrice: 150,
  grannyPrice: 400,
  tennisPrice: 700,
  strongmanPrice: 1100,
  catapultPrice: 1700,
  cranePrice: 2500,

  // Market
  priceGrowth: 1.75, // price × this at each level
  maxLevel: 8,
  powerPrice: 40,
  powerPer: 0.12, // + launcher speed share per level
  gunPrice: 60,
  gunPer: 1, // confetti shots per run per level
  helmetPrice: 50,
  helmetPer: 0.05, // + restitution per level
  maxRestitution: 0.95,
  capePrice: 70,
  capePer: 0.12, // − air drag share per level
  magnetPrice: 45,
  magnetPer: 1.5, // m of coin reach per level
  gliderPrice: 120,
  gliderPer: 1.5, // s of glide per run per level
} as const satisfies Record<string, number>;

export type Tuning = { readonly [K in keyof typeof DEFAULT_TUNING]: number };
