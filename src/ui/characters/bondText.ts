import { BALANCE } from '../../content/balance';
import { CHARACTERS } from '../../content/characters';
import { PLANT_BY_ID } from '../../content/plants';
import { STR } from '../../content/strings';
import { format } from '../../core/num';
import { bondValue, type BondCompanion, type BondTier } from '../../core/sill';

const SB = BALANCE.sill.bonds;
const W = STR.windowsill;

export function fmtX(x: number): string {
  if (x >= 1000) return format(x);
  return x >= 10 ? x.toFixed(0) : x.toFixed(1).replace(/\.0$/, '');
}

/** "Tidepool Orchid ×5.2, +8 h time away, +40% away efficiency" for a Bond tier, given its plant lift. */
export function bondEffect(who: BondCompanion, tier: BondTier, sweet: boolean, lift: number): string {
  if (!tier) return '';
  const plant = CHARACTERS[who].plant;
  const parts: string[] = [];
  if (plant) parts.push(W.bondPlant(PLANT_BY_ID[plant].name, fmtX(lift)));
  const pct = (v: number[]) => Math.round(bondValue(v, tier, sweet) * 100);
  if (who === 'juniper') parts.push(W.bondEffects.juniper(pct(SB.juniper.pebbles)));
  else if (who === 'theo') parts.push(W.bondEffects.theo(bondValue(SB.theo.capHours, tier, sweet), pct(SB.theo.offlineRate)));
  else if (who === 'dilly') parts.push(W.bondEffects.dilly(pct(SB.dilly.stamps)));
  else parts.push(W.bondEffects.ansel(pct(SB.ansel.petalsAndTending)));
  return parts.join(', ') + (sweet ? W.bondSweetheart : '');
}

export function bondTierName(tier: BondTier): string {
  return tier ? W.bondTiers[tier - 1] : '';
}
