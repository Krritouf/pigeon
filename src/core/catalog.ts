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

export const LAUNCHER_IDS = ['bat', 'golf'] as const;
export type LauncherId = (typeof LAUNCHER_IDS)[number];

export interface Launcher {
  readonly id: LauncherId;
  readonly name: string;
  /** Record distance (m) needed to use it. */
  readonly unlockAt: (t: Tuning) => number;
  /** Speed (m/s) at a full gauge, before upgrades. */
  readonly speed: (t: Tuning) => number;
}

export const LAUNCHERS: readonly Launcher[] = [
  { id: 'bat', name: 'Batte', unlockAt: () => 0, speed: (t) => t.batSpeed },
  { id: 'golf', name: 'Club de golf', unlockAt: (t) => t.golfUnlock, speed: (t) => t.golfSpeed },
];

export function launcher(id: LauncherId): Launcher {
  const l = LAUNCHERS.find((x) => x.id === id);
  if (!l) throw new Error(`unknown launcher ${id}`);
  return l;
}

export function upgrade(id: UpgradeId): Upgrade {
  const u = UPGRADES.find((x) => x.id === id);
  if (!u) throw new Error(`unknown upgrade ${id}`);
  return u;
}
