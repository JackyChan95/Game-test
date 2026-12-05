import type { Scene } from '../../core/types';
import { ACT4_SCENES } from './act4';
import { AFTER_SCENES } from './after';
import { ANSEL_SCENES } from './ansel';
import { DILLY_SCENES } from './dilly';
import { HEART_SCENES } from './hearts';
import { JUNIPER_SCENES } from './juniper';
import { THEO_SCENES } from './theo';
import { TOWN_SCENES } from './town';
import { WREN_SCENES } from './wren';
import { YEAR1_SCENES } from './year1';
import { LATER_SCENES } from './years2to4';

// Every scene in the game, by id. Chapters, keepsake moments, epilogues and
// bonus scenes all live in this folder; no story text lives in components.
const ALL: Scene[] = [...YEAR1_SCENES, ...LATER_SCENES, ...JUNIPER_SCENES, ...THEO_SCENES, ...DILLY_SCENES, ...ANSEL_SCENES, ...WREN_SCENES, ...HEART_SCENES, ...ACT4_SCENES, ...AFTER_SCENES, ...TOWN_SCENES];

export const SCENES: Record<string, Scene> = Object.fromEntries(ALL.map((s) => [s.id, s]));

export function hasScene(id: string): boolean {
  return !!SCENES[id];
}

export const ALL_SCENES = ALL;
