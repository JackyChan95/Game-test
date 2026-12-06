// The room engine: maps, objects, the player, scripting and the in-game menus.
//
// A stage is plain data plus async script functions (see stages/*.js and
// README.md). Scripts receive `ctx`, a small API for talking, giving items,
// flipping flags, opening puzzle widgets and so on.
(function () {
  const ER = (window.ER = window.ER || {});
  const { gfx, audio, ui, font } = ER;
  const T = (ER.T = 16);
  const W = ER.W, H = ER.H;
  const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  ER.DIRS = DIRS;

  // ---------------------------------------------------------------- Save data
  const KEY = 'locked-in-escape.v1';
  ER.save = {
    data: { name: '', options: { text: 'MID', palette: 'GREEN', music: true, sfx: true }, done: {}, found: {} },
    load() {
      try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d) Object.assign(this.data, d, { options: Object.assign(this.data.options, d.options) }); } catch (e) { /* storage unavailable */ }
      return this.data;
    },
    write() { try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) { /* storage unavailable */ } },
  };

  // ---------------------------------------------------------------- Stages
  ER.stages = [];
  ER.registerStage = (def) => { ER.stages.push(def); return def; };
  // Stories group stages under one menu entry. A stage names its story with
  // `story: id`; stages without one belong to the first story registered.
  ER.stories = [];
  ER.registerStory = (def) => { ER.stories.push(def); return def; };

  // Default tiles. A stage can add its own with `tiles: { ch: {...} }` and a
  // room can override with `legend`.
  ER.TILES = {
    '#': { sprite: 'wall', solid: true },
    '=': { sprite: 'wall_plain', solid: true },
    'L': { sprite: 'wall_lab', solid: true },
    'X': { sprite: 'void', solid: true },
    '.': { sprite: 'floor_wood' },
    ',': { sprite: 'floor_tile' },
    ':': { sprite: 'floor_check' },
    '~': { sprite: 'floor_carpet' },
    '"': { sprite: 'floor_grass' },
  };

  const asLines = (t) => (Array.isArray(t) ? t : [t]);
  const fmtTime = (s) => { s = Math.floor(s); const m = Math.floor(s / 60); return (m < 10 ? '0' : '') + m + ':' + ('0' + (s % 60)).slice(-2); };
  ER.fmtTime = fmtTime;

  // ---------------------------------------------------------------- Game
  class Game {
    constructor(stage) {
      this.stage = stage;
      this.flags = {};
      this.inv = [];
      this.items = stage.items || {};
      this.frame = 0;
      this.steps = 0;
      this.hintTier = {};
      this.hintsUsed = 0;
      this.timers = [];
      this.tweens = [];
      this.busy = 0;
      this.fade = 0; // 0 = clear, 1 = black
      this.shakeT = 0;
      this.won = false;
      this.rooms = {};
      for (const id in stage.rooms) this.rooms[id] = this.buildRoom(id, stage.rooms[id]);
      const st = stage.start;
      this.player = { x: st.x, y: st.y, dir: st.dir || 'down', moving: false, prog: 0, walkT: 0, wasMoving: false, turnT: 0 };
      this.roomId = st.room || Object.keys(stage.rooms)[0];
      this.ctx = makeCtx(this);
      gfx.mode = 'light';
      this.bumpT = 0;
    }
    get room() { return this.rooms[this.roomId]; }
    get name() { return ER.save.data.name || 'KAI'; }

    buildRoom(id, def) {
      const legend = Object.assign({}, ER.TILES, this.stage.tiles || {}, def.legend || {});
      const map = def.map.map((row) => Array.from(row).map((ch) => legend[ch] || legend['.']));
      const objects = (def.objects || []).map((o) => Object.assign({ w: 1, h: 1, ox: 0, oy: 0, mx: 0, my: 0 }, o, { room: id }));
      return { id, def, map, objects, w: def.map[0].length, h: def.map.length };
    }

    // ---- queries
    visible(o) {
      if (o.hidden) return false;
      if (o.visible && !o.visible(this.ctx, o)) return false;
      return true;
    }
    covers(o, x, y) { return x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h; }
    objectsAt(x, y, room) {
      return (room || this.room).objects.filter((o) => this.visible(o) && this.covers(o, x, y));
    }
    isSolidObj(o) { return o.solid !== false && !o.walkable && !o.glow && !o.ink; }
    blocked(x, y, ignore) {
      const r = this.room;
      if (x < 0 || y < 0 || x >= r.w || y >= r.h) return true;
      const objs = this.objectsAt(x, y);
      if (objs.some((o) => o.walkable && o !== ignore)) return false;
      if (r.map[y][x].solid) return true;
      return objs.some((o) => o !== ignore && this.isSolidObj(o));
    }
    findObj(id) {
      for (const rid in this.rooms) { const o = this.rooms[rid].objects.find((q) => q.id === id); if (o) return o; }
      return null;
    }

    // ---- scripting
    run(fn, ...args) {
      if (!fn) return Promise.resolve();
      this.busy++;
      let p;
      try { p = Promise.resolve(fn(this.ctx, ...args)); } catch (e) { p = Promise.reject(e); }
      return p.catch((e) => console.error(e)).finally(() => { this.busy--; });
    }
    say(t) { return ui.say(this.fmt(t)); }
    fmt(t) { return String(t).replace(/\{name\}/g, this.name); }

    // ---- per-frame update
    update(inp) {
      this.frame++;
      for (let i = this.tweens.length - 1; i >= 0; i--) if (this.tweens[i]()) this.tweens.splice(i, 1);
      if (this.shakeT > 0) this.shakeT--;
      if (ui.stack.length) { ui.update(inp); return; }
      // Timers run on game time, so menus pause them.
      for (let i = this.timers.length - 1; i >= 0; i--) {
        const tm = this.timers[i];
        if (this.frame >= tm.at) { this.timers.splice(i, 1); this.run(tm.fn); }
      }
      if (this.stage.onFrame) this.stage.onFrame(this.ctx);
      if (this.busy || this.won) return;
      const p = this.player;
      if (p.moving) { this.stepMove(inp); return; }
      if (this.queuedTap) { const [tx, ty] = this.queuedTap; this.queuedTap = null; this.clickTile(tx, ty); }
      if (inp.pressed('START')) { this.run(startMenu); return; }
      // Number keys pick an item from the bag; Q cycles through it.
      for (const ch of inp.typed) {
        if (ch >= '1' && ch <= '9') this.select(this.inv[+ch - 1] === this.selected ? null : this.inv[+ch - 1] || null);
        else if (ch === 'q' || ch === 'Q') this.select(this.inv.length ? this.inv[(this.inv.indexOf(this.selected) + 1) % this.inv.length] : null);
      }
      if (inp.pressed('A')) { this.act(); return; }
      if (inp.pressed('B') && this.selected) { this.select(null); audio.sfx('cancel'); return; }
      this.next(inp);
    }
    // Decide the next step: a held direction wins, then a tapped path.
    next(inp) {
      const p = this.player;
      const d = inp.dirHeld();
      if (d) { this.path = null; this.pathAction = null; p.dir = d; this.tryMove(d, inp); return; }
      if (!this.path) return;
      if (this.path.length) {
        const nd = this.path.shift(), [dx, dy] = DIRS[nd];
        p.dir = nd;
        if (this.blocked(p.x + dx, p.y + dy)) { this.path = this.pathAction = null; return; }
        this.tryMove(nd, inp); return;
      }
      const act = this.pathAction; this.path = this.pathAction = null;
      if (act) act();
    }
    // A (or a tap on a thing): use the selected item on it, or inspect it.
    act() {
      if (this.selected) { const id = this.selected; this.select(null); this.run(() => this.useItem(id)); }
      else this.interact();
    }
    select(id) {
      if (id && !this.inv.includes(id)) id = null;
      if (id !== this.selected && id) audio.sfx('blip');
      this.selected = id || null;
    }
    tryMove(d, inp) {
      const p = this.player, [dx, dy] = DIRS[d];
      const nx = p.x + dx, ny = p.y + dy;
      if (this.blocked(nx, ny)) {
        p.wasMoving = false;
        const objs = this.objectsAt(nx, ny);
        const pushable = objs.find((o) => o.pushable);
        if (pushable && this.tryPush(pushable, dx, dy)) return;
        const bumper = objs.find((o) => o.onBump);
        if (bumper) { this.run(bumper.onBump, bumper); return; }
        if (this.bumpT <= this.frame) { audio.sfx('bump'); this.bumpT = this.frame + 18; }
        return;
      }
      p.moving = true; p.prog = 0; p.tx = nx; p.ty = ny;
    }
    stepMove(inp) {
      const p = this.player;
      const speed = inp.held('B') ? 4 : 16 / 7;
      p.prog += speed; p.walkT += speed;
      if (p.prog >= T - 0.01) {
        p.x = p.tx; p.y = p.ty; p.moving = false; p.prog = 0; p.wasMoving = true;
        this.steps++;
        this.arrive();
        // Carry straight on in the same frame, so walking never stutters.
        if (!this.busy && !ui.stack.length && !this.won) {
          if (this.queuedTap) { const [tx, ty] = this.queuedTap; this.queuedTap = null; this.clickTile(tx, ty); }
          this.next(inp);
        }
      }
    }
    arrive() {
      const p = this.player;
      for (const o of this.objectsAt(p.x, p.y)) if (o.onEnter) this.run(o.onEnter, o);
      const rd = this.room.def;
      if (rd.onStep) this.run(rd.onStep, p.x, p.y);
      if (this.stage.onStep) this.run(this.stage.onStep, p.x, p.y);
    }
    tryPush(o, dx, dy) {
      if (!this.canPushTo(o, dx, dy)) return false;
      this.run(async (ctx) => {
        audio.sfx('push');
        await ctx.slide(o, dx, dy);
        if (o.onPushed) await o.onPushed(ctx, o);
        if (this.stage.onPush) await this.stage.onPush(ctx, o);
      });
      return true;
    }
    // Could o slide one tile by (dx, dy)? Every tile it moves into must be free.
    canPushTo(o, dx, dy) {
      for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) {
        const x = o.x + i + dx, y = o.y + j + dy;
        if (this.covers(o, x, y)) continue;
        const r = this.room;
        if (x < 0 || y < 0 || x >= r.w || y >= r.h || r.map[y][x].solid || r.map[y][x].noPush) return false;
        if (this.objectsAt(x, y).some((q) => q !== o && (this.isSolidObj(q) || q.blocksPush))) return false;
        if (x === this.player.x && y === this.player.y) return false;
      }
      if (o.canPush && !o.canPush(this.ctx, dx, dy)) return false;
      return true;
    }

    // ---- pushing by tapping: tap a pushable thing to pick it, then tap an
    // arrow beside it. You walk round behind it and push it one tile.
    pushOptions(o) {
      const p = this.player, out = [];
      for (const d in DIRS) {
        const [dx, dy] = DIRS[d];
        if (!this.canPushTo(o, dx, dy)) continue;
        // Where the arrow sits (the tile it will move into) and where you stand.
        const ax = dx > 0 ? o.x + o.w : dx < 0 ? o.x - 1 : o.x, ay = dy > 0 ? o.y + o.h : dy < 0 ? o.y - 1 : o.y;
        const sx = dx > 0 ? o.x - 1 : dx < 0 ? o.x + o.w : o.x, sy = dy > 0 ? o.y - 1 : dy < 0 ? o.y + o.h : o.y;
        const here = p.x === sx && p.y === sy;
        if (!here && (this.blocked(sx, sy) || !this.findPath([[sx, sy]]))) continue;
        out.push({ d, ax, ay, sx, sy, here });
      }
      return out;
    }
    pushChoices() {
      const o = this.pushTarget;
      if (!o || !this.room.objects.includes(o) || !this.visible(o)) { this.pushTarget = null; return []; }
      const p = this.player, key = [o.x, o.y, p.x, p.y].join();
      if (this.pushKey !== key) { this.pushKey = key; this.pushOpts = this.pushOptions(o); }
      return this.pushOpts;
    }
    drawPushArrows(g, cx, cy) {
      if (!this.pushTarget || this.busy || ui.stack.length) return;
      const opts = this.pushChoices(), o = this.pushTarget;
      if (!o) return;
      const P = gfx.painter(g, 'light'), bob = Math.floor(this.frame / 15) % 2;
      // Corner brackets on the picked object.
      const x0 = o.x * T - cx - 2, y0 = o.y * T - cy - 2, x1 = x0 + o.w * T + 3, y1 = y0 + o.h * T + 3;
      for (const [x, y, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) {
        P.rect(sx > 0 ? x : x - 4, y, 5, 1, 3); P.rect(x, sy > 0 ? y : y - 4, 1, 5, 3);
      }
      // An arrow on each tile it could slide into, pointing that way.
      for (const a of opts) {
        const [dx, dy] = DIRS[a.d];
        const tx = a.ax * T + 8 - cx + dx * (3 + bob), ty = a.ay * T + 8 - cy + dy * (3 + bob);
        const row = (k, half, sh) => {
          const px = tx - dx * k, py = ty - dy * k;
          if (dx) P.rect(px, py - half, 1, half * 2 + 1, sh); else P.rect(px - half, py, half * 2 + 1, 1, sh);
        };
        for (let k = -1; k <= 8; k++) row(k, k < 5 ? Math.max(0, k) + 1 : 2, 0); // outline
        for (let k = 0; k <= 7; k++) row(k, k < 5 ? k : 1, 3);
      }
    }
    // A tap on the world: walk there, or walk up to the thing tapped and use it.
    click(sx, sy) {
      if (this.busy || this.won) return;
      const [cx, cy] = this.camera();
      const tx = Math.floor((sx + cx) / T), ty = Math.floor((sy + cy) / T);
      // Mid-step: remember the tap and act on it the moment the step lands.
      if (this.player.moving) { this.queuedTap = [tx, ty]; this.path = null; this.pathAction = null; return; }
      this.clickTile(tx, ty);
    }
    clickTile(tx, ty) {
      const p = this.player, r = this.room;
      if (tx < 0 || ty < 0 || tx >= r.w || ty >= r.h) return;
      if (this.pushTarget) {
        const a = this.pushChoices().find((q) => q.ax === tx && q.ay === ty);
        if (a) {
          const push = () => { p.dir = a.d; this.tryMove(a.d); };
          if (a.here) push(); else { this.path = this.findPath([[a.sx, a.sy]]); this.pathAction = push; }
          return;
        }
        const tapped = this.objectsAt(tx, ty).includes(this.pushTarget);
        this.pushTarget = null;
        if (tapped) { this.walkToAndAct(tx, ty); return; } // second tap: inspect it
      }
      if (!this.selected) {
        const pushable = this.objectsAt(tx, ty).find((o) => o.pushable);
        if (pushable) {
          this.pushTarget = pushable; this.pushKey = null; audio.sfx('blip');
          if (!this.pushChoices().length) ui.toast("It won't budge from here.");
          else if (!ER.save.data.pushTip) { ER.save.data.pushTip = true; ER.save.write(); ui.toast('Tap an arrow to push it'); }
          return;
        }
      }
      if (tx === p.x && ty === p.y) { this.act(); return; }
      const dirFrom = (x, y) => (Math.abs(tx - x) > Math.abs(ty - y) ? (tx > x ? 'right' : 'left') : (ty > y ? 'down' : 'up'));
      if (!this.blocked(tx, ty)) {
        // Items used on the ground (a shovel) get used where you walk to.
        const ground = this.selected && this.items[this.selected] && this.items[this.selected].useOnGround;
        const path = this.findPath([[tx, ty]]);
        if (path) { this.path = path; this.pathAction = ground ? () => this.act() : null; } else audio.sfx('bump');
        return;
      }
      this.walkToAndAct(tx, ty);
    }
    walkToAndAct(tx, ty) {
      const p = this.player;
      const dirFrom = (x, y) => (Math.abs(tx - x) > Math.abs(ty - y) ? (tx > x ? 'right' : 'left') : (ty > y ? 'down' : 'up'));
      const adjacent = Math.abs(tx - p.x) + Math.abs(ty - p.y) === 1;
      const act = () => { p.dir = dirFrom(p.x, p.y); this.act(); };
      if (adjacent) { act(); return; }
      const goals = [[tx, ty + 1], [tx, ty - 1], [tx - 1, ty], [tx + 1, ty]].filter(([x, y]) => !this.blocked(x, y));
      const path = goals.length && this.findPath(goals);
      if (path) { this.path = path; this.pathAction = act; } else audio.sfx('bump');
    }
    // Cheapest path to any goal tile. Tiles that trigger something (warps,
    // piano keys) cost extra, so taps don't set them off by accident.
    findPath(goals) {
      const r = this.room, p = this.player, key = (x, y) => y * r.w + x;
      const goal = new Set(goals.map(([x, y]) => key(x, y)));
      const dist = new Map([[key(p.x, p.y), 0]]), prev = new Map(), open = [[0, p.x, p.y]];
      while (open.length) {
        open.sort((a, b) => a[0] - b[0]);
        const [d, x, y] = open.shift(), k = key(x, y);
        if (d > dist.get(k)) continue;
        if (goal.has(k)) { const path = []; let c = k; while (prev.has(c)) { const [pk, dir] = prev.get(c); path.unshift(dir); c = pk; } return path; }
        for (const dir in DIRS) {
          const nx = x + DIRS[dir][0], ny = y + DIRS[dir][1];
          if (this.blocked(nx, ny)) continue;
          const nk = key(nx, ny);
          const trig = !goal.has(nk) && this.objectsAt(nx, ny).some((o) => o.onEnter);
          const nd = d + 1 + (trig ? 40 : 0);
          if (nd < (dist.has(nk) ? dist.get(nk) : Infinity)) { dist.set(nk, nd); prev.set(nk, [k, dir]); open.push([nd, nx, ny]); }
        }
      }
      return null;
    }
    facing() { const p = this.player, [dx, dy] = DIRS[p.dir]; return [p.x + dx, p.y + dy]; }
    interact() {
      const [fx, fy] = this.facing();
      const isTarget = (o) => o.onInteract || o.text;
      let o = this.objectsAt(fx, fy).filter(isTarget).sort((a, b) => (b.solid !== false) - (a.solid !== false))[0];
      // Reach across counters/tables to the object behind them.
      if (!o) { const ov = this.objectsAt(fx, fy).find((q) => q.counter); if (ov) { const [dx, dy] = DIRS[this.player.dir]; o = this.objectsAt(fx + dx, fy + dy).filter(isTarget)[0]; } }
      if (!o) o = this.objectsAt(this.player.x, this.player.y).filter(isTarget)[0];
      if (!o) { const t = this.room.map[fy] && this.room.map[fy][fx]; if (t && t.text) this.run((ctx) => ctx.say(t.text)); return; }
      if (o.onInteract) this.run(o.onInteract, o);
      else this.run((ctx) => ctx.say(...asLines(typeof o.text === 'function' ? o.text(ctx, o) : o.text)));
    }
    targetObject() {
      const [fx, fy] = this.facing();
      let o = this.objectsAt(fx, fy).filter((q) => q.onUse || q.onInteract || q.text)[0];
      if (!o) { const ov = this.objectsAt(fx, fy).find((q) => q.counter); if (ov) { const [dx, dy] = DIRS[this.player.dir]; o = this.objectsAt(fx + dx, fy + dy)[0]; } }
      return o || this.objectsAt(this.player.x, this.player.y).find((q) => q.onUse) || null;
    }
    async useItem(id) {
      const ctx = this.ctx, item = this.items[id] || {};
      const target = this.targetObject();
      if (target && target.onUse) {
        const h = typeof target.onUse === 'function' ? target.onUse : target.onUse[id] || target.onUse['*'];
        if (h) { await h(ctx, id, target); return; }
      }
      if (item.onUse) { const r = await item.onUse(ctx, target); if (r !== false) return; }
      if (target) await ctx.say(`Using the ${item.name} on that does nothing.`);
      else await ctx.say(`There's nothing here to use the ${item.name} on.`);
    }
    async combine(a, b) {
      const ctx = this.ctx;
      const c = this.stage.combine || {};
      const r = c[a + '+' + b] || c[b + '+' + a];
      if (!r) { await ctx.say(`The ${this.items[a].name} and the ${this.items[b].name} don't go together.`); return; }
      if (typeof r === 'function') { await r(ctx); return; }
      for (const id of r.consume || [a, b]) ctx.take(id);
      if (r.text) await ctx.say(...asLines(r.text));
      if (r.result) await ctx.give(r.result);
    }

    // ---- hints: the first goal not yet done supplies the hint.
    async hint() {
      const ctx = this.ctx;
      const goals = this.stage.hints || [];
      const gi = goals.findIndex((g) => !g.done(ctx));
      if (gi < 0) { await ctx.say('You have everything you need. Find the way out!'); return; }
      const g = goals[gi];
      const tier = this.hintTier[gi] || 0;
      const n = g.hints.length;
      if (tier < n) { this.hintTier[gi] = tier + 1; this.hintsUsed++; }
      const show = Math.min(tier, n - 1);
      await ctx.say(`HINT ${show + 1}/${n}: ` + g.hints[show]);
    }

    // ---- rendering
    camera() {
      const r = this.room, p = this.player;
      const [px, py] = this.playerPx();
      const rw = r.w * T, rh = r.h * T;
      let cx = rw <= W ? (rw - W) / 2 : Math.max(0, Math.min(rw - W, px + 8 - W / 2));
      let cy = rh <= H ? (rh - H) / 2 : Math.max(0, Math.min(rh - H, py + 8 - H / 2));
      if (this.shakeT) cx += (this.shakeT % 4 < 2 ? -2 : 2);
      return [Math.round(cx), Math.round(cy)];
    }
    playerPx() {
      const p = this.player, [dx, dy] = DIRS[p.dir];
      return p.moving ? [p.x * T + dx * p.prog, p.y * T + dy * p.prog] : [p.x * T, p.y * T];
    }
    draw(g) {
      const r = this.room;
      const [cx, cy] = this.camera();
      g.fillStyle = gfx.color(3); g.fillRect(0, 0, W, H);
      const x0 = Math.max(0, Math.floor(cx / T)), y0 = Math.max(0, Math.floor(cy / T));
      const x1 = Math.min(r.w - 1, Math.floor((cx + W) / T)), y1 = Math.min(r.h - 1, Math.floor((cy + H) / T));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) gfx.blit(g, r.map[y][x].sprite, x * T - cx, y * T - cy);
      const ctx = this.ctx;
      const vis = r.objects.filter((o) => this.visible(o) && (!o.glow || gfx.mode === 'dark') && (!o.ink || gfx.hasInk()));
      const layer = (o) => o.layer || (o.glow || o.ink ? 'floor' : 'normal');
      const drawObj = (o) => {
        const sx = o.x * T + o.mx + o.ox - cx, sy = o.y * T + o.my + o.oy - cy;
        if (o.draw) { o.draw(g, sx, sy, ctx, o); return; }
        let s = typeof o.sprite === 'function' ? o.sprite(ctx, o) : o.sprite;
        if (o.frames) s = o.frames[Math.floor(this.frame / (o.frameTime || 30)) % o.frames.length];
        if (s) gfx.blit(g, s, sx, sy, o.flip);
      };
      vis.filter((o) => layer(o) === 'floor').forEach(drawObj);
      // Normal layer: y-sorted with the player.
      const [px, py] = this.playerPx();
      const list = vis.filter((o) => layer(o) === 'normal').map((o) => ({ o, z: (o.y + o.h) * T + o.my + (o.z || 0) }));
      list.push({ player: true, z: py + T + 0.5 });
      list.sort((a, b) => a.z - b.z);
      for (const it of list) {
        if (it.player) this.drawPlayer(g, px - cx, py - cy);
        else drawObj(it.o);
      }
      vis.filter((o) => layer(o) === 'top').forEach(drawObj);
      if (this.stage.drawOverlay) this.stage.drawOverlay(g, ctx, cx, cy);
      this.drawPushArrows(g, cx, cy);
      if (this.fade > 0) { g.globalAlpha = Math.min(1, this.fade); g.fillStyle = gfx.ui(3); g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
      if (this.flashT > 0) { g.globalAlpha = this.flashT / 10; g.fillStyle = gfx.ui(0); g.fillRect(0, 0, W, H); g.globalAlpha = 1; this.flashT--; }
    }
    drawPlayer(g, x, y) {
      const p = this.player;
      if (p.hidden) return;
      const step = p.moving || p.wasMoving ? Math.floor(p.walkT / 16) % 4 : 0;
      const frame = step % 2;
      let dir = p.dir, flip = false;
      if (dir === 'right') { dir = 'left'; flip = true; }
      if ((dir === 'down' || dir === 'up') && step === 3) flip = true;
      gfx.blit(g, `player_${dir}_${frame}`, x, y - 2, flip);
    }
  }
  ER.Game = Game;

  // ---------------------------------------------------------------- ctx API
  function makeCtx(game) {
    const ctx = {
      game,
      get name() { return game.name; },
      get player() { return game.player; },
      get dark() { return gfx.mode === 'dark'; },
      get palette() { return gfx.pal; },
      get steps() { return game.steps; },
      get room() { return game.roomId; },
      get frame() { return game.frame; },

      // Dialog. Each argument is one or more pages of text.
      async say(...texts) { for (const t of texts) await ui.say(game.fmt(t)); },
      ask(text, options, opts) { return ui.ask(game.fmt(text), options, opts); },
      async yes(text) { return (await ui.ask(game.fmt(text), ['YES', 'NO'])) === 0; },
      open(layer) { return ui.open(layer); },
      paper(o) { return ui.open(new ui.Paper(o)); },
      dial(o) { return ui.open(new ui.DialLock(o)); },
      keypad(o) { return ui.open(new ui.Keypad(o)); },
      clock(o) { return ui.open(new ui.ClockFace(o)); },
      nameEntry(o) { return ui.open(new ui.NameEntry(o)); },
      toast(t) { ui.toast(game.fmt(t)); },

      // Flags
      flag: (k) => game.flags[k],
      set: (k, v) => { game.flags[k] = v === undefined ? true : v; },
      toggle: (k) => (game.flags[k] = !game.flags[k]),

      // Inventory
      has: (id) => game.inv.includes(id),
      async give(id, opts) {
        if (!game.inv.includes(id)) game.inv.push(id);
        if (opts && opts.silent) return;
        audio.sfx('item');
        game.newItem = id;
        await ui.say(`${game.name} got the ${game.items[id].name}!`);
        if (!ER.save.data.bagTip) {
          ER.save.data.bagTip = true; ER.save.write();
          await ui.say('It went into your bag, under the screen. Tap an item to hold it, then tap what to use it on. Tap it again to look at it.');
        }
      },
      take: (id) => { const i = game.inv.indexOf(id); if (i >= 0) game.inv.splice(i, 1); if (game.selected === id) game.selected = null; },
      swap: (from, to) => { const i = game.inv.indexOf(from); if (i >= 0) game.inv[i] = to; else game.inv.push(to); if (game.selected === from) game.selected = null; },

      // Objects
      obj: (id) => game.findObj(id),
      show: (id) => { const o = game.findObj(id); if (o) o.hidden = false; },
      hide: (id) => { const o = game.findObj(id); if (o) o.hidden = true; },
      objectAt: (x, y) => game.objectsAt(x, y)[0] || null,
      objectsAt: (x, y) => game.objectsAt(x, y),
      // Animate an object one tile; resolves when it lands.
      slide(o, dx, dy, speed) {
        speed = speed || 2;
        return new Promise((res) => {
          let k = 0;
          game.tweens.push(() => {
            k += speed; o.mx = dx * k; o.my = dy * k;
            if (k >= T) { o.x += dx; o.y += dy; o.mx = o.my = 0; res(); return true; }
          });
        });
      },

      // World
      setDark(on) { gfx.mode = on ? 'dark' : 'light'; },
      sfx: (n) => audio.sfx(n),
      play: (notes, o) => audio.seq(notes, o),
      tone: (f, d, o) => audio.tone(f, d, o),
      music: (n) => audio.music(n),
      duck: (on) => audio.duck(on),
      wait: (ms) => new Promise((res) => { const until = game.frame + Math.round(ms / 16.7); game.tweens.push(() => { if (game.frame >= until) { res(); return true; } }); }),
      after(ms, fn) { game.timers.push({ at: game.frame + Math.round(ms / 16.7), fn }); },
      shake(frames) { game.shakeT = frames || 20; },
      flash() { game.flashT = 10; },
      async fadeOut(frames) { frames = frames || 12; for (let i = 1; i <= frames; i++) { game.fade = i / frames; await ctx.wait(16); } },
      async fadeIn(frames) { frames = frames || 12; for (let i = frames - 1; i >= 0; i--) { game.fade = i / frames; await ctx.wait(16); } },
      async warp(room, x, y, dir) {
        audio.sfx('door');
        await ctx.fadeOut(10);
        game.path = game.pathAction = game.queuedTap = game.pushTarget = null;
        game.roomId = room; Object.assign(game.player, { x, y, moving: false, wasMoving: false });
        if (dir) game.player.dir = dir;
        const rd = game.rooms[room].def;
        await ctx.fadeIn(10);
        if (rd.onEnter) await rd.onEnter(ctx);
      },
      // Walk the player n tiles (cutscenes).
      async walk(dir, n) {
        const p = game.player;
        p.dir = dir;
        for (let i = 0; i < (n || 1); i++) {
          const [dx, dy] = DIRS[dir];
          await new Promise((res) => {
            let k = 0;
            p.moving = true; p.tx = p.x + dx; p.ty = p.y + dy;
            game.tweens.push(() => { k += 2; p.prog = k; p.walkT += 2; if (k >= T) { p.x = p.tx; p.y = p.ty; p.moving = false; p.prog = 0; res(); return true; } });
          });
        }
      },
      // Finish the stage.
      async win(text) {
        game.won = true;
        audio.stopMusic();
        audio.sfx('win');
        if (text) await ctx.say(...asLines(text));
        await ctx.fadeOut(30);
        ER.finishStage(game);
      },
    };
    return ctx;
  }

  // ---------------------------------------------------------------- Menus
  async function startMenu(ctx) {
    const game = ctx.game;
    let sel = 0;
    for (;;) {
      const opts = ['BAG', game.name.toUpperCase(), 'HINT', 'OPTIONS', 'RESTART', 'QUIT', 'EXIT'];
      const i = await ui.choose(opts, { x: 88, y: 0, w: 72, start: sel, cancel: 6 });
      sel = i < 0 ? 0 : i;
      if (i === 0) { const r = await bagMenu(ctx); if (r === 'close') return; }
      else if (i === 1) await playerCard(ctx);
      else if (i === 2) { await game.hint(); return; }
      else if (i === 3) await optionsMenu();
      else if (i === 4) { if (await ctx.yes('Restart this room from the beginning?')) { ER.startStage(game.stage); return; } }
      else if (i === 5) { if (await ctx.yes('Leave this room and return to the stage list?')) { ER.toStageSelect(); return; } }
      else return;
    }
  }

  async function bagMenu(ctx) {
    const game = ctx.game;
    let sel = 0;
    for (;;) {
      if (!game.inv.length) { await ctx.say('Your bag is empty.'); return; }
      const names = game.inv.map((id) => game.items[id].name.toUpperCase()).concat(['CANCEL']);
      const i = await ui.choose(names, { x: 8, y: 0, w: 144, start: sel, cancel: names.length - 1, footer: (k) => k < game.inv.length ? short(game.items[game.inv[k]]) : '' });
      if (i < 0 || i >= game.inv.length) return;
      sel = i;
      const id = game.inv[i];
      const a = await ui.choose(['USE', 'EXAMINE', 'COMBINE', 'BACK'], { x: 88, y: 56, w: 72, cancel: 3 });
      if (a === 0) { ui.closeAll(); await game.useItem(id); return 'close'; }
      if (a === 1) { await examine(ctx, id); }
      if (a === 2) {
        const others = game.inv.filter((x) => x !== id);
        if (!others.length) { await ctx.say('You have nothing to combine it with.'); continue; }
        const labels = others.map((x) => game.items[x].name.toUpperCase()).concat(['CANCEL']);
        const b = await ui.choose(labels, { x: 8, y: 0, w: 144, cancel: labels.length - 1, title: 'WITH?' });
        if (b >= 0 && b < others.length) { await game.combine(id, others[b]); sel = 0; }
      }
    }
  }
  function short(item) { return item.desc || ''; }
  async function examine(ctx, id) {
    const item = ctx.game.items[id];
    const e = item.examine;
    if (typeof e === 'function') await e(ctx);
    else await ctx.say(...asLines(e || item.desc || `It's a ${item.name}.`));
  }

  // The player card. A renames you; B closes.
  class PlayerCard extends ui.Layer {
    constructor(game) { super(); this.game = game; }
    update(inp) {
      if (inp.pressed('A')) { audio.sfx('select'); this.done('rename'); }
      else if (inp.pressed('B') || inp.pressed('START')) { audio.sfx('cancel'); this.done(null); }
    }
    draw(g) {
      const game = this.game, x = 8, y = 8;
      ui.frame(g, x, y, 144, 128);
      const t = (s, a, b, sh) => font.draw(g, s, a, b, gfx.ui(sh == null ? 3 : sh));
      t('PLAYER CARD', x + 39, y + 8);
      gfx.blit(g, 'player_down_0', x + 12, y + 28, false, 'light');
      t('NAME/', x + 40, y + 28, 2); t(game.name, x + 76, y + 28);
      t('ROOM/', x + 40, y + 42, 2); t(game.stage.short || game.stage.title, x + 76, y + 42);
      t('TIME/', x + 40, y + 56, 2); t(fmtTime(game.frame / 60), x + 76, y + 56);
      t('STEPS/', x + 40, y + 70, 2); t(String(game.steps), x + 82, y + 70);
      t('HINTS/', x + 40, y + 84, 2); t(String(game.hintsUsed), x + 82, y + 84);
      ui.button(g, 'RENAME', x + 22, y + 108); ui.button(g, 'BACK', x + 84, y + 108);
    }
    click(x, y, inp) { if (y >= 112 && y < 132 && x < 82) inp.pulse('A'); else inp.pulse('B'); }
  }
  async function playerCard(ctx) {
    const game = ctx.game;
    if ((await ui.open(new PlayerCard(game))) !== 'rename') return;
    const n = await ctx.nameEntry({ initial: game.name, cancelable: true, title: 'NEW NAME?' });
    if (n && n !== game.name) { ER.save.data.name = n; ER.save.write(); await ctx.say(`From now on, you are ${n}!`); }
  }

  // Some palettes start locked: they show as ????? until a stage unlocks them.
  ER.LOCKED_PALETTES = ['VIOLET'];
  ER.paletteFound = (k) => !ER.LOCKED_PALETTES.includes(k) || !!(ER.save.data.found || {})[k];
  ER.unlockPalette = (k) => { ER.save.data.found = ER.save.data.found || {}; if (!ER.save.data.found[k]) { ER.save.data.found[k] = true; ER.save.write(); } };

  // Options: text speed, palette, music, sound. Changes apply live.
  class OptionsLayer extends ui.Layer {
    constructor() { super(); this.i = 0; this.pal = ER.save.data.options.palette; }
    rows() {
      const o = ER.save.data.options;
      return [['TEXT', o.text], ['COLOR', ER.paletteFound(this.pal) ? this.pal : '?????'], ['MUSIC', o.music ? 'ON' : 'OFF'], ['SOUND', o.sfx ? 'ON' : 'OFF'], ['DONE', '']];
    }
    change(d) {
      const o = ER.save.data.options;
      const cyc = (arr, v) => arr[(arr.indexOf(v) + d + arr.length) % arr.length];
      if (this.i === 0) o.text = cyc(['SLOW', 'MID', 'FAST', 'INSTANT'], o.text);
      if (this.i === 1) {
        // A locked color shows as ????? and can't be chosen yet.
        this.pal = cyc(ER.PALETTE_ORDER, this.pal);
        if (ER.paletteFound(this.pal)) { o.palette = this.pal; gfx.setPalette(o.palette); ER.applyTheme(); }
      }
      if (this.i === 2) { o.music = !o.music; audio.setMusicOn(o.music); }
      if (this.i === 3) { o.sfx = !o.sfx; audio.sfxOn = o.sfx; }
      audio.sfx('click');
      ER.save.write();
    }
    update(inp) {
      const n = 5;
      if (inp.repeat('down')) { this.i = (this.i + 1) % n; audio.sfx('move'); }
      if (inp.repeat('up')) { this.i = (this.i + n - 1) % n; audio.sfx('move'); }
      if (this.i < 4 && (inp.repeat('right') || inp.pressed('A'))) this.change(1);
      else if (this.i < 4 && inp.repeat('left')) this.change(-1);
      else if ((this.i === 4 && inp.pressed('A')) || inp.pressed('B') || inp.pressed('START')) { audio.sfx('cancel'); this.done(); }
    }
    click(x, y, inp) {
      const i = Math.floor((y - 23) / 13);
      if (x < 16 || x >= 144 || i < 0 || i > 4) { inp.pulse('B'); return; }
      this.i = i;
      if (i === 4) inp.pulse('A'); else this.change(x < 112 ? -1 : 1);
    }
    draw(g) {
      ui.frame(g, 16, 16, 128, 82);
      this.rows().forEach(([k, v], i) => {
        const y = 26 + i * 13;
        ui.text(g, k, 32, y);
        if (v) ui.text(g, '◀' + v.padStart(7, ' ') + '▶', 74, y, i === this.i ? 3 : 2);
        if (i === this.i) ui.text(g, '▶', 22, y);
      });
      const locked = !ER.paletteFound(this.pal);
      const about = ['How fast text appears.', locked ? 'Locked. Some colors have to be found.' : 'Changes how everything looks. Try them all!', 'Background music.', 'Sound effects.', 'Back to the game.'][this.i];
      ui.frame(g, 4, 102, 152, 38);
      font.wrap(about, 23).slice(0, 2).forEach((l, k) => font.draw(g, l, 10, 110 + k * 12, gfx.ui(3)));
    }
  }
  ER.OptionsLayer = OptionsLayer;
  ER.examineItem = examine;
  function optionsMenu() { return ui.open(new OptionsLayer()); }
  ER.optionsMenu = optionsMenu;
})();
