import type { Tuning } from './tuning';

export const UPGRADE_IDS = ['power', 'gun', 'helmet', 'cape', 'magnet', 'glider'] as const;
export type UpgradeId = (typeof UPGRADE_IDS)[number];

export interface Upgrade {
  readonly id: UpgradeId;
  readonly name: string;
  readonly desc: string;
  readonly basePrice: (t: Tuning) => number;
}

export const UPGRADES: readonly Upgrade[] = [
  { id: 'power', name: 'Gros bras', desc: '+vitesse au lancer', basePrice: (t) => t.powerPrice },
  { id: 'gun', name: 'Fusil à confettis', desc: '+1 tir en vol', basePrice: (t) => t.gunPrice },
  { id: 'helmet', name: 'Casque à ressort', desc: '+rebond au sol', basePrice: (t) => t.helmetPrice },
  { id: 'cape', name: 'Cape de super-pigeon', desc: "−frottement de l'air", basePrice: (t) => t.capePrice },
  { id: 'magnet', name: 'Aimant à pièces', desc: '+portée des pièces', basePrice: (t) => t.magnetPrice },
  { id: 'glider', name: 'Parachute-planeur', desc: '+temps de vol plané', basePrice: (t) => t.gliderPrice },
];

export const LAUNCHER_IDS = ['bat', 'golf', 'granny', 'tennis', 'strongman', 'catapult', 'crane'] as const;
export type LauncherId = (typeof LAUNCHER_IDS)[number];

export interface Launcher {
  readonly id: LauncherId;
  readonly name: string;
  /** Price in the market. The bat is owned from the start. */
  readonly price: (t: Tuning) => number;
  /** Speed (m/s) at a full gauge, before upgrades. */
  readonly speed: (t: Tuning) => number;
  /** What sets it apart, in the player's words, and the tuning values it replaces. */
  readonly trait: string;
  readonly tweaks?: Partial<Tuning>;
  /** Where the pigeon leaves from, in metres, when it is not where he waits: the raised bucket. */
  readonly release?: { readonly x: number; readonly y: number };
}

/** From the weakest to the strongest. */
export const LAUNCHERS: readonly Launcher[] = [
  { id: 'bat', name: 'Batteur', price: () => 0, speed: (t) => t.batSpeed, trait: 'Simple et efficace' },
  { id: 'golf', name: 'Golfeur', price: (t) => t.golfPrice, speed: (t) => t.golfSpeed, trait: 'Tire plus haut', tweaks: { loft: 1.2 } },
  { id: 'granny', name: 'Mamie', price: (t) => t.grannyPrice, speed: (t) => t.grannySpeed, trait: 'Zone PARFAIT deux fois plus large', tweaks: { sweetSpot: 0.8 } },
  { id: 'tennis', name: 'Tennis', price: (t) => t.tennisPrice, speed: (t) => t.tennisSpeed, trait: 'Premier rebond très puissant', tweaks: { firstBounceBonus: 0.35 } },
  { id: 'strongman', name: 'Hercule', price: (t) => t.strongmanPrice, speed: (t) => t.strongmanSpeed, trait: 'Barre rapide, mais PARFAIT surpuissant', tweaks: { gaugePeriod: 0.75, perfectBonus: 1.25 } },
  { id: 'catapult', name: 'Catapulte', price: (t) => t.catapultPrice, speed: (t) => t.catapultSpeed, release: { x: -16.2, y: 20.6 }, trait: 'Part de haut, beaucoup de pièces en altitude', tweaks: { skyCoinGapMin: 15, skyCoinGapMax: 40 } },
  { id: 'crane', name: 'Grue', price: (t) => t.cranePrice, speed: (t) => t.craneSpeed, trait: 'Tir tendu, garde sa vitesse aux rebonds', tweaks: { loft: 0.9, groundKeep: 0.92 } },
];

export function launcher(id: LauncherId): Launcher {
  const l = LAUNCHERS.find((x) => x.id === id);
  if (!l) throw new Error(`unknown launcher ${id}`);
  return l;
}

/** The tuning as this launcher changes it. Applying it twice changes nothing more. */
export const tunedFor = (id: LauncherId, t: Tuning): Tuning => ({ ...t, ...launcher(id).tweaks });

export function upgrade(id: UpgradeId): Upgrade {
  const u = UPGRADES.find((x) => x.id === id);
  if (!u) throw new Error(`unknown upgrade ${id}`);
  return u;
}
