import { CHAPTERS } from '../../content/chapters';
import { KEEPSAKES } from '../../content/keepsakes';
import { SCENES } from '../../content/scenes';
import { enterEventAction, tick } from '../game';
import { startNewGame } from '../lifecycle';
import { advance, allLines, choose, currentBeat, isDone, skip, startScene, type SceneContext } from '../sceneRunner';
import { finishScene } from '../scenesQueue';
import { applyFlag, checkChapters } from '../story';
import type { Beat, Scene } from '../types';
import { newGame, reachGoal, sill } from './helpers';

const ctx = (over: Partial<SceneContext> = {}): SceneContext => ({ flags: {}, ...over });

describe('scene runner', () => {
  const sc: Scene = {
    id: 't',
    title: 'T',
    hue: 'dawn',
    beats: [
      { kind: 'line', who: 'narration', text: 'one' },
      { kind: 'line', who: 'juniper', text: 'won', onlyIf: { placement: 'win' } },
      { kind: 'line', who: 'juniper', text: 'lost', onlyIf: { notPlacement: 'win' } },
      {
        kind: 'choice',
        options: [
          { label: 'a', then: [{ kind: 'line', who: 'you', text: 'picked a' }] },
          { label: 'b', setFlag: ['x', 'y'], then: [{ kind: 'line', who: 'you', text: 'picked b' }] },
        ],
      },
      { kind: 'line', who: 'narration', text: 'end', onlyIf: { sweetheart: 'theo' } },
      { kind: 'line', who: 'narration', text: 'fin' },
    ],
  };

  it('skips lines whose condition fails', () => {
    let r = startScene(sc, ctx({ placement: 'other' }));
    r = advance(r, ctx({ placement: 'other' }));
    expect((currentBeat(r) as Extract<Beat, { kind: 'line' }>).text).toBe('lost');
    let w = startScene(sc, ctx({ placement: 'win' }));
    w = advance(w, ctx({ placement: 'win' }));
    expect((currentBeat(w) as Extract<Beat, { kind: 'line' }>).text).toBe('won');
  });

  it('plays a choice in place, returns its flag, then continues', () => {
    const c = ctx();
    let r = skip(startScene(sc, c), c);
    expect(currentBeat(r)!.kind).toBe('choice');
    expect(advance(r, c)).toBe(r); // can't tap past a choice
    const picked = choose(r, 1, c);
    expect(picked.flag).toEqual(['x', 'y']);
    r = picked.runner;
    expect((currentBeat(r) as Extract<Beat, { kind: 'line' }>).text).toBe('picked b');
    r = advance(r, c);
    expect((currentBeat(r) as Extract<Beat, { kind: 'line' }>).text).toBe('fin');
    r = advance(r, c);
    expect(isDone(r)).toBe(true);
  });

  it('shows sweetheart lines only to sweethearts', () => {
    const c = ctx({ sweetheart: 'theo' });
    let r = skip(startScene(sc, c), c);
    r = choose(r, 0, c).runner;
    r = advance(r, c);
    expect((currentBeat(r) as Extract<Beat, { kind: 'line' }>).text).toBe('end');
  });
});

describe('content', () => {
  it('every chapter and every keepsake written so far has a scene, and lines are short', () => {
    for (const ch of CHAPTERS.slice(0, 4)) expect(SCENES[ch.sceneId]).toBeDefined();
    for (const s of Object.values(SCENES)) {
      for (const l of allLines(s.beats)) {
        // 1–2 sentences per line; short fragments ("Spoons. Left.") count, as in the spec's own
        // samples, so allow three. Notes are in-world documents (logbooks, letters) and exempt.
        if (l.who === 'note') continue;
        const sentences = l.text.split(/[.!?]["”']?\s+(?=[A-Z"“])/).length;
        expect([s.id, l.text, sentences <= 3]).toEqual([s.id, l.text, true]);
      }
    }
  });

  it('keepsake scene lengths match their rarity', () => {
    const range = { sketch: [2, 4], watercolor: [5, 8], gilded: [8, 14], postmarked: [8, 14] } as const;
    for (const k of KEEPSAKES) {
      const s = SCENES[k.sceneId];
      if (!s) continue;
      const lines = s.beats.length;
      const [lo, hi] = range[k.rarity];
      expect([k.id, lines >= lo && lines <= hi]).toEqual([k.id, true]);
    }
  });
});

describe('chapters', () => {
  it('a new save plays Chapter 1 and gets the postcard', () => {
    const s = newGame();
    startNewGame(s);
    expect(s.chapter).toBe(1);
    expect(s.keepsakes['free-to-a-good-grower']).toBeDefined();
    expect(s.pendingScenes[0]).toMatchObject({ sceneId: 'ch1', kind: 'chapter' });
  });

  it('Chapter 2 plays at the Spring goal; Chapter 3 when Summer begins', () => {
    const s = newGame();
    startNewGame(s);
    s.plants = { emberFern: 150 };
    while (!s.goalReached) tick(s, 1000);
    expect(s.chapter).toBe(2);
    expect(s.sillOpen).toBe(4);
    expect(s.giftBundles).toBe(1);
    expect(s.keepsakes['special-delivery']).toBeDefined();
    enterEventAction(s);
    expect(s.season).toBe('summer');
    expect(s.chapter).toBe(3);
    expect(s.keepsakes['night-10957']).toBeDefined();
  });

  it('Chapter 4 plays at the Year 1 Fair with the placement, and Upset when Juniper is beaten', () => {
    const s = newGame();
    startNewGame(s);
    s.chapter = 3;
    s.season = 'winter';
    s.plants = { auroraWillow: 2000 };
    sill(s, ['cocoa-no-comment', 'ship-lights', 'losers-table', 'the-dead-twig'], 40, 5);
    reachGoal(s);
    tick(s, 100);
    const r = enterEventAction(s)!;
    expect(r.place).toBe(1);
    expect(s.chapter).toBe(4);
    expect(s.chapterPlacement[4]).toBe('win');
    expect(s.pendingScenes.map((p) => p.sceneId)).toEqual(['ch1', 'ch4', 'upset']);
    expect(s.features.winterRest).toBe(true);
    expect(s.sillOpen).toBe(5);
  });

  it('chapters never skip ahead: Chapter 3 waits for Chapter 2', () => {
    const s = newGame();
    startNewGame(s);
    s.season = 'summer';
    checkChapters(s);
    expect(s.chapter).toBe(1);
  });

  it('Chapter 7 waits a little into Autumn so it does not land on top of Chapter 6', () => {
    const s = newGame();
    s.chapter = 5;
    s.year = 2;
    s.season = 'summer';
    s.plants = { auroraWillow: 100 };
    reachGoal(s);
    tick(s, 100);
    enterEventAction(s);
    expect(s.chapter).toBe(6);
    for (let i = 0; i < 25; i++) tick(s, 1000);
    expect(s.chapter).toBe(7);
  });

  it('finishing a scene marks it seen and drops it from the queue', () => {
    const s = newGame();
    startNewGame(s);
    finishScene(s, 'ch1');
    expect(s.pendingScenes).toEqual([]);
    expect(s.scenesSeen.ch1).toBe(true);
  });
});

describe('sweetheart flags', () => {
  it('"something more" sets one sweetheart; "friend" clears only that one', () => {
    const s = newGame();
    applyFlag(s, ['sweetheart', 'theo']);
    expect(s.flags.sweetheart).toBe('theo');
    applyFlag(s, ['friend', 'juniper']);
    expect(s.flags.sweetheart).toBe('theo');
    applyFlag(s, ['sweetheart', 'juniper']);
    expect(s.flags.sweetheart).toBe('juniper');
    applyFlag(s, ['friend', 'juniper']);
    expect(s.flags.sweetheart).toBeUndefined();
  });
});
