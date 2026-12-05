// The bag: a row of item cards under the game screen.
// Tap an item to hold it, then tap something in the room to use it there
// (or press A while facing it). Tap the held item again to look at it.
// Keyboard: 1-9 pick an item, Q cycles, X puts it away.
//
// Items can have a full-colour 12x12 pixel icon: `icon: [rows]` in the
// stage's item list, using the colour letters in COLORS below.
(function () {
  const ER = window.ER;
  const { audio, ui } = ER;

  const COLORS = {
    k: '#1b1626', w: '#ffffff', s: '#b8c0cc', S: '#6c7486', y: '#f4c542', Y: '#b07c1c',
    o: '#f08a3c', r: '#e04848', p: '#f28cc0', b: '#8a5a3a', B: '#5a3420', g: '#5cc45c',
    G: '#2c7a3c', u: '#5aa8f0', U: '#2c5aa8', c: '#a8ecff', v: '#9a6ae0', t: '#e8d4a8',
  };
  const GENERIC = [
    '............',
    '....kkkk....',
    '...k....k...',
    '..kkkkkkkk..',
    '.kttttttttk.',
    '.kttbbbbttk.',
    '.kttbyybttk.',
    '.kttbbbbttk.',
    '.kttttttttk.',
    '.kttttttttk.',
    '..kkkkkkkk..',
    '............',
  ];
  const iconCache = {};
  function icon(game, id) {
    const key = game.stage.id + ':' + id;
    if (iconCache[key]) return iconCache[key];
    const rows = (game.items[id] && game.items[id].icon) || GENERIC;
    const cv = document.createElement('canvas');
    cv.width = rows[0].length; cv.height = rows.length;
    const g = cv.getContext('2d');
    rows.forEach((row, y) => Array.from(row).forEach((ch, x) => { if (COLORS[ch]) { g.fillStyle = COLORS[ch]; g.fillRect(x, y, 1, 1); } }));
    return (iconCache[key] = cv);
  }
  // A soft colour per item, so cards are easy to tell apart at a glance.
  function hue(id) { let h = 0; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 360; return h; }

  const el = document.getElementById('bag');
  const tip = document.getElementById('tip');
  let sig = '';

  function game() { const s = ER.scene && ER.scene(); return s && s.game; }

  function sync() {
    const gm = game();
    const s = gm ? [gm.stage.id, gm.inv.join(','), gm.selected, gm.newItem].join('|') : '';
    if (s === sig) return;
    sig = s;
    el.textContent = '';
    document.body.classList.toggle('playing', !!gm);
    if (!gm) { tip.textContent = ''; return; }
    if (!gm.inv.length) { const e = document.createElement('span'); e.className = 'empty'; e.textContent = 'Your bag is empty'; el.appendChild(e); }
    gm.inv.forEach((id, i) => {
      const item = gm.items[id] || { name: id };
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'item' + (gm.selected === id ? ' held' : '') + (gm.newItem === id ? ' pop' : '');
      b.style.setProperty('--h', hue(id));
      b.title = `${item.name} (${i + 1})`;
      const cv = document.createElement('canvas');
      cv.width = 12; cv.height = 12;
      cv.getContext('2d').drawImage(icon(gm, id), 0, 0);
      const t = document.createElement('span');
      t.textContent = item.name;
      b.append(cv, t);
      b.addEventListener('click', () => tapItem(id));
      el.appendChild(b);
    });
    if (gm.newItem) setTimeout(() => { if (gm.newItem) { gm.newItem = null; } }, 900);
    const held = gm.selected && gm.items[gm.selected];
    tip.textContent = held ? `Holding the ${held.name}. Tap where to use it, or tap it again to look at it.` : '';
  }

  function tapItem(id) {
    audio.unlock();
    const gm = game();
    if (!gm || gm.won) return;
    if (gm.busy || ui.stack.length) { audio.sfx('bump'); return; }
    if (gm.selected !== id) { gm.select(id); return; }
    // Second tap: look at it (and combine, in stages that have recipes).
    gm.select(null);
    gm.run(async (ctx) => {
      await ER.examineItem(ctx, id);
      const others = gm.inv.filter((x) => x !== id);
      if (gm.stage.combine && others.length && gm.inv.includes(id)) {
        const labels = others.map((x) => gm.items[x].name.toUpperCase()).concat(['NO THANKS']);
        const b = await ui.choose(labels, { x: 8, y: 0, w: 144, cancel: labels.length - 1, title: 'COMBINE WITH?' });
        if (b >= 0 && b < others.length) await gm.combine(id, others[b]);
      }
    });
  }

  // The held item, shown in a bubble over the player's head.
  function drawHeld(g, gm) {
    if (!gm.selected || gm.busy || ui.stack.length) return;
    const [cx, cy] = gm.camera(), [px, py] = gm.playerPx();
    const x = Math.round(px - cx + 1), y = Math.round(py - cy - 15);
    const bob = Math.floor(gm.frame / 20) % 2;
    g.fillStyle = '#1b1626'; g.fillRect(x, y + bob, 14, 14);
    g.fillStyle = '#ffffff'; g.fillRect(x + 1, y + 1 + bob, 12, 12);
    g.fillStyle = '#1b1626'; g.fillRect(x + 6, y + 14 + bob, 2, 1);
    g.drawImage(icon(gm, gm.selected), x + 1, y + 1 + bob);
  }

  ER.bag = { sync, drawHeld, icon };
})();
