import type { Beat, Condition, Placement, Scene } from './types';

// A pure cursor over a scene's beats. The overlay renders `current`, and calls
// `advance` on tap or `choose` on a choice. Lines whose condition fails are
// skipped; a choice's `then` beats play next, in place.

export interface SceneContext {
  placement?: Placement;
  sweetheart?: string;
  flags: Record<string, string>;
}

interface Frame {
  beats: Beat[];
  i: number;
}

export interface Runner {
  sceneId: string;
  stack: Frame[];
}

export function conditionOk(c: Condition | undefined, ctx: SceneContext): boolean {
  if (!c) return true;
  if ('sweetheart' in c) return ctx.sweetheart === c.sweetheart;
  if ('notSweetheart' in c) return !ctx.sweetheart;
  if ('notSweetheartOf' in c) return ctx.sweetheart !== c.notSweetheartOf;
  if ('placement' in c) return ctx.placement === c.placement;
  if ('notPlacement' in c) return ctx.placement !== c.notPlacement;
  if ('flag' in c) return ctx.flags[c.flag] === c.value;
  return true;
}

/** Move to the first playable beat at or after the cursor, popping finished frames. */
function settle(r: Runner, ctx: SceneContext): Runner {
  const stack = r.stack.map((f) => ({ ...f }));
  while (stack.length) {
    const top = stack[stack.length - 1];
    if (top.i >= top.beats.length) {
      stack.pop();
      if (stack.length) stack[stack.length - 1].i += 1;
      continue;
    }
    const b = top.beats[top.i];
    if (conditionOk(b.onlyIf, ctx)) break;
    top.i += 1;
  }
  return { ...r, stack };
}

export function startScene(scene: Scene, ctx: SceneContext): Runner {
  return settle({ sceneId: scene.id, stack: [{ beats: scene.beats, i: 0 }] }, ctx);
}

export function currentBeat(r: Runner): Beat | null {
  const top = r.stack[r.stack.length - 1];
  return top ? top.beats[top.i] ?? null : null;
}

export function isDone(r: Runner): boolean {
  return r.stack.length === 0;
}

export function advance(r: Runner, ctx: SceneContext): Runner {
  const b = currentBeat(r);
  if (!b || b.kind === 'choice') return r;
  const stack = r.stack.map((f) => ({ ...f }));
  stack[stack.length - 1].i += 1;
  return settle({ ...r, stack }, ctx);
}

/** Pick a choice option: its beats play next. Returns the flag to set, if any. */
export function choose(r: Runner, option: number, ctx: SceneContext): { runner: Runner; flag?: [string, string] } {
  const b = currentBeat(r);
  if (!b || b.kind !== 'choice') return { runner: r };
  const opt = b.options[option];
  if (!opt) return { runner: r };
  const stack = r.stack.map((f) => ({ ...f }));
  stack.push({ beats: opt.then, i: 0 });
  const nextCtx = opt.setFlag ? { ...ctx, flags: { ...ctx.flags, [opt.setFlag[0]]: opt.setFlag[1] } } : ctx;
  return { runner: settle({ ...r, stack }, nextCtx), flag: opt.setFlag };
}

/** Skip ahead to the next choice or the end. */
export function skip(r: Runner, ctx: SceneContext): Runner {
  let cur = r;
  for (let guard = 0; guard < 500; guard++) {
    const b = currentBeat(cur);
    if (!b || b.kind === 'choice') return cur;
    cur = advance(cur, ctx);
  }
  return cur;
}

/** Every line a scene could show, for tests and word counts. */
export function allLines(beats: Beat[]): { who: string; text: string }[] {
  const out: { who: string; text: string }[] = [];
  for (const b of beats) {
    if (b.kind === 'line') out.push({ who: b.who, text: b.text });
    else for (const o of b.options) out.push(...allLines(o.then));
  }
  return out;
}
