import type { UpgradeDef } from '../core/types';
import { BALANCE } from './balance';
import { PLANTS } from './plants';

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

const PANE_NAMES = [
  'Mend the Panes',
  'Mend the Panes',
  'Mend the Panes',
  'Mend the Panes',
  'Mend the Panes',
  'Mend the Panes',
];
const PANE_DESC = [
  'Putty and a steady hand. The worst of the cracks, done.',
  'New glass along the south wall.',
  'The roof ridge, finally watertight.',
  'Every pane wiped and every frame painted.',
  'The old leaded panels, re-leaded.',
  'Not a draught left in the place. Wren would hardly know it.',
];

const CARE_NAMES = ['Fresh Soil', 'Seaweed Feed', 'Careful Pruning', "Wren's Margin Notes"];
const CARE_DESC = [
  'Repot into fresh loam from the hill.',
  'A bucket of kelp tea from the harbor.',
  'Trim back the leggy growth so the light goes where it should.',
  "Follow the pencilled notes in the margins of Wren's almanac.",
];

const B = BALANCE.upgrades;

export const UPGRADES: UpgradeDef[] = [
  ...B.panes.costs.map(
    (cost, i): UpgradeDef => ({
      id: `panes-${i + 1}`,
      name: `${PANE_NAMES[i]} ${ROMAN[i]}`,
      desc: `${PANE_DESC[i]} All Glow ×${B.panes.mult}.`,
      cost,
      effect: { kind: 'globalMult', x: B.panes.mult },
      group: 'panes',
      rank: i + 1,
      requires: i > 0 ? { upgrade: `panes-${i}` } : undefined,
    }),
  ),
  {
    id: 'watering-can',
    name: 'Copper Watering Can',
    desc: 'Heavy, dented and perfect. Tending gives twice as much.',
    cost: B.wateringCan.cost,
    effect: { kind: 'tendMult', x: B.wateringCan.tendMult },
    group: 'tools',
    rank: 1,
  },
  {
    id: 'rain-chain',
    name: 'Rain Chain',
    desc: 'Copper cups down the drainpipe. The glasshouse tends itself once a second.',
    cost: B.rainChain.cost,
    effect: { kind: 'autoTend', perSec: B.rainChain.perSec },
    group: 'tools',
    rank: 1,
  },
  {
    id: 'rain-barrel',
    name: 'Rain Barrel',
    desc: `Enough water for a long absence. Time away counts for ${B.rainBarrel.hours} hours more.`,
    cost: B.rainBarrel.cost,
    effect: { kind: 'offlineCapHours', hours: B.rainBarrel.hours },
    group: 'tools',
    rank: 1,
  },
  ...PLANTS.flatMap((p) =>
    Array.from({ length: B.care.ranks }, (_, r): UpgradeDef => ({
      id: `care-${p.id}-${r + 1}`,
      name: `${p.name}: ${CARE_NAMES[r] ?? `Care ${ROMAN[r]}`}`,
      desc: `${CARE_DESC[r] ?? 'More care.'} ${p.name} ×${B.care.mult}, and all Glow +${Math.round(B.care.allGlow * 100)}%.`,
      cost: B.care.costFactor * p.baseCost * Math.pow(B.care.costGrowth, r),
      effect: { kind: 'plantMult', plantId: p.id, x: B.care.mult, allGlow: B.care.allGlow },
      group: `care-${p.id}`,
      rank: r + 1,
      requires: {
        plantId: p.id,
        owned: B.care.minOwned,
        upgrade: r > 0 ? `care-${p.id}-${r}` : undefined,
      },
    })),
  ),
];

export const UPGRADE_BY_ID: Record<string, UpgradeDef> = Object.fromEntries(UPGRADES.map((u) => [u.id, u]));
