/**
 * Every gameplay tuning value, in metres, seconds and dollars.
 * Starting values come from the prototype (prototype/config.js), which was played and found fun.
 */
export const DEFAULT_TUNING = {
  // Physics
  gravity: 20, // m/s² downwards
  airDrag: 0.0009, // a = -k·v·|v|
  restitution: 0.42, // share of vertical speed kept on a bounce
  firstBounceBonus: 0, // + restitution on the first bounce of a run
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
  loft: 1, // vertical speed multiplier at the launch
  swingDelay: 0.14, // s between letting go and the pigeon leaving
  catapultSwing: 0.28, // s, the same for the catapult: its arm then moves about as fast as the flight that follows

  // Goal
  finishDistance: 5000, // m to the funfair

  // Money
  moneyPerMeter: 0.5,
  coinValue: 5,
  recordBonus: 0.5, // $ per metre beyond the old record

  // Ground objects: widths and heights are in world.ts, with the drawings they follow
  objectStart: 15, // m before the first gap
  objectGapMin: 35, // m between two objects
  objectGapMax: 110,
  bonusChance: 0.7, // share of objects that help
  trampKeep: 1.1, // share of vertical speed given back by a trampoline
  trampUp: 18, // m/s upwards at least, off a trampoline
  trampForward: 1.15, // forward speed multiplier off a trampoline
  springUp: 26, // m/s upwards off a spring
  springForward: 14, // m/s forwards added by a spring
  fanLift: 60, // m/s² upwards in a fan's wind
  fanPush: 25, // m/s² forwards in a fan's wind
  fanHeight: 20, // m, how high the wind reaches
  mudKeep: 0.4, // share of forward speed kept in mud
  mudFriction: 9, // m/s² on top of the slide friction
  hayKeep: 0.5, // share of forward speed kept in a haystack
  hayUp: 2, // m/s upwards at least, off a haystack

  // Coins
  coinStart: -20, // m: the first cluster comes one gap later, within reach of the bat
  coinGapMin: 45, // m between two clusters
  coinGapMax: 135,
  highCoinChance: 0.35, // share of clusters between 27 and 70 m up
  skyCoinGapMin: 45, // m along the flight between two clusters
  skyCoinGapMax: 100,
  coinReach: 4.5, // m from the pigeon's centre, before the magnet
  pigeonCenter: 3.5, // m, the pigeon's centre above his feet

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
