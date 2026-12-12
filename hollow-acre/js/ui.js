'use strict';
/* Hollow Acre: the HUD, every menu, and the flow from one day to the next. */

const UI = (() => {
  const $ = (id) => document.getElementById(id);

  /** Tiny element builder: h('div', { class: 'x', onclick }, child, 'text', [more]). */
  function h(tag, a, ...kids) {
    const e = document.createElement(tag);
    if (a) {
      for (const k in a) {
        const v = a[k];
        if (v == null || v === false) continue;
        if (k === 'class') e.className = v;
        else if (k === 'style') e.style.cssText = v;
        else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
        else e.setAttribute(k, v === true ? '' : v);
      }
    }
    for (const c of kids.flat(3)) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(String(c)));
    return e;
  }
  const ic = (id, tier, cls) => h('img', { class: 'ic' + (cls ? ' ' + cls : ''), src: Art.iconURL(id, tier || 0), alt: '', draggable: 'false' });
  function btn(label, fn, cls, attrs) {
    return h('button', Object.assign({
      type: 'button', class: 'btn' + (cls ? ' ' + cls : ''),
      onclick: (e) => { Sound.play('click'); fn(e); },
    }, attrs || {}), label);
  }
  const row = (...kids) => h('div', { class: 'row' }, ...kids);
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

  let screen = 'title';
  let modal = null;
  let tick10 = 0;
  const cache = {};

  // ------------------------------------------------------------------ names and words
  function tierOf(id) { return isTool(id) && S && S.tools ? S.tools[id] : 0; }
  function itemName(id) {
    const it = ITEMS[id];
    if (it.kind === 'tool') return TIER_NAMES[tierOf(id)] + ' ' + it.name.toLowerCase();
    return it.name;
  }
  function toolText(t, tier) {
    if (t === 'hoe' || t === 'can') {
      const [f, hw] = TOOL_AREA[tier];
      const area = hw ? `a ${2 * hw + 1} by ${f} patch` : f > 1 ? `${f} tiles in a row` : 'one tile';
      return (t === 'hoe' ? 'Tills ' : 'Waters ') + area + (t === 'can' ? `. Holds ${CAN_CAP[tier]} water.` : '.');
    }
    if (t === 'axe' || t === 'pick') return `Hits ${TOOL_POWER[tier]}x as hard.`;
    return `Deals ${SICKLE_DMG[tier]} damage.`;
  }
  function itemDesc(id) {
    const it = ITEMS[id];
    if (it.kind === 'tool') return it.desc + ' ' + toolText(id, tierOf(id));
    if (it.desc) return it.desc;
    if (it.kind === 'forage') return it.food ? 'Grew wild on the farm. Eat it, or sell it.' : 'Grew wild on the farm. Sell it.';
    if (it.kind === 'gem') return 'A gem from the Hollow. Sell it, or keep it for crafting.';
    if (it.kind === 'loot') return 'Something from the Hollow. Sell it, or keep it for crafting.';
    return '';
  }
  const isFood = (id) => !!(ITEMS[id].food || ITEMS[id].hp);
  function seasonLine() {
    const y = yearNo();
    return `${SEASONS[seasonIdx()].name} ${dayInSeason()}` + (y > 1 ? `, year ${y}` : '');
  }

  // ------------------------------------------------------------------ small drawn icons for the HUD
  function wxURL(w) {
    const k = 'wx:' + w;
    if (cache[k]) return cache[k];
    const c = document.createElement('canvas'); c.width = 12; c.height = 12;
    const x = c.getContext('2d');
    const r = (a, b, ww, hh, col) => { x.fillStyle = col; x.fillRect(a, b, ww, hh); };
    if (w === 'sun') {
      r(4, 1, 4, 10, '#ffd84a'); r(1, 4, 10, 4, '#ffd84a'); r(2, 2, 8, 8, '#ffd84a'); r(3, 3, 6, 6, '#ffb52e'); r(4, 4, 2, 2, '#fff3a0');
    } else {
      const cl = w === 'storm' ? '#8a8aa0' : '#e8eef6', cd = w === 'storm' ? '#5e5e78' : '#b9c6d6';
      r(2, 3, 8, 4, cl); r(3, 2, 4, 1, cl); r(1, 4, 10, 3, cl); r(1, 6, 10, 1, cd);
      if (w === 'rain') { r(3, 8, 1, 2, '#6fb0f0'); r(6, 9, 1, 2, '#6fb0f0'); r(9, 8, 1, 2, '#6fb0f0'); }
      if (w === 'storm') { r(6, 7, 2, 2, '#ffd84a'); r(5, 9, 2, 1, '#ffd84a'); r(4, 10, 2, 2, '#ffd84a'); }
      if (w === 'snow') { r(3, 8, 1, 1, '#fff'); r(6, 10, 1, 1, '#fff'); r(9, 8, 1, 1, '#fff'); r(4, 10, 1, 1, '#fff'); }
    }
    return (cache[k] = c.toDataURL());
  }
  function portraitURL(look) {
    const k = 'p:' + JSON.stringify(look);
    return cache[k] || (cache[k] = Art.human(look)[0][0].toDataURL());
  }

  // ------------------------------------------------------------------ HUD
  function buildHud() {
    $('hCoin').src = Art.spriteURL(Art.coin(), 'coin');
    const hb = $('hotbar');
    hb.replaceChildren();
    for (let i = 0; i < HOTBAR; i++) {
      hb.append(h('button', {
        type: 'button', class: 'slot', 'data-i': i, 'aria-label': 'Hotbar slot ' + ((i + 1) % 10),
        onclick: (e) => { S.sel = i; refreshHotbar(); e.currentTarget.blur(); },
      }));
    }
    $('bBag').onclick = (e) => { e.currentTarget.blur(); Sound.play('click'); openModal('bag'); };
    $('bEat').onclick = (e) => { e.currentTarget.blur(); eatHeld(); };
    $('bMenu').onclick = (e) => { e.currentTarget.blur(); Sound.play('click'); openModal('pause'); };
  }

  function refreshHotbar() {
    if (!S || S.demo) return;
    const slots = $('hotbar').children;
    for (let i = 0; i < HOTBAR; i++) {
      const el = slots[i];
      const s = S.inv[i];
      const key = s ? s.id + ':' + s.n + ':' + tierOf(s.id) + ':' + (i === S.sel) : 'e:' + (i === S.sel);
      if (el.dataset.k === key) continue;
      el.dataset.k = key;
      el.classList.toggle('sel', i === S.sel);
      el.replaceChildren(...[
        h('span', { class: 'key' }, (i + 1) % 10),
        s && ic(s.id, tierOf(s.id)),
        s && s.n > 1 && h('span', { class: 'cnt' }, s.n),
        s && s.id === 'can' && h('span', { class: 'water' }, h('i')),
      ].filter(Boolean));
      el.setAttribute('aria-label', s ? `${itemName(s.id)}${s.n > 1 ? ' x' + s.n : ''}` : 'Empty slot');
    }
    const s = selItem();
    const name = s ? itemName(s.id) + (s.n > 1 ? ` x${s.n}` : '') : '';
    if (cache.held !== name) {
      cache.held = name;
      const el = $('heldName');
      el.textContent = name;
      if (name) flash(el, 1500); else el.classList.remove('show');
    }
  }

  function setText(id, v) { if (cache['t' + id] !== v) { cache['t' + id] = v; $(id).textContent = v; } }
  function setBar(id, f) {
    const v = Math.round(clamp(f, 0, 1) * 1000) / 10;
    if (cache['b' + id] !== v) { cache['b' + id] = v; $(id).style.width = v + '%'; }
  }
  function setShown(id, on) { if (cache['s' + id] !== on) { cache['s' + id] = on; $(id).hidden = !on; } }

  function updateHud() {
    setText('hDate', seasonLine());
    setText('hTime', fmtTime(S.time));
    const holl = S.loc === 'hollow';
    setShown('hWx', !holl);
    setShown('hFloor', holl);
    if (holl) setText('hFloor', 'Floor ' + S.hol.floor);
    else if (cache.wx !== S.weather) { cache.wx = S.weather; $('hWx').src = wxURL(S.weather); $('hWx').alt = { sun: 'Sunny', rain: 'Rain', storm: 'Storm', snow: 'Snow' }[S.weather]; }
    setText('hGold', fmtGold(S.gold));
    setBar('barE', S.energy / M.maxEnergy);
    setText('valE', Math.ceil(S.energy) + '');
    $('barE').parentNode.classList.toggle('low', S.energy < 15);
    setShown('rowHp', holl || S.hp < M.maxHp);
    setBar('barH', S.hp / M.maxHp);
    setText('valH', Math.ceil(S.hp) + '');
    const held = selItem();
    setShown('rowWa', !!(held && held.id === 'can'));
    setBar('barW', M.bottomless ? 1 : S.water / canCap());
    setText('valW', M.bottomless ? 'full' : S.water + '');
    // The tithe.
    const due = titheDue(), have = S.gold + shippedValue(), d = daysToTithe();
    setText('tWhen', d === 0 ? 'Tithe tonight' : `Tithe in ${plural(d, 'day')}`);
    setText('tAmt', `${fmtGold(Math.min(have, due))} / ${fmtGold(due)}`);
    setBar('barT', have / due);
    $('hudR').classList.toggle('urgent', d <= 1 && have < due);
    $('hudR').classList.toggle('covered', have >= due);
    const ws = $('hotbar').querySelector('.water i');
    if (ws) ws.style.width = (M.bottomless ? 100 : Math.round(S.water / canCap() * 100)) + '%';
  }

  // ------------------------------------------------------------------ toasts, pickups, banner
  function toast(msg) {
    const box = $('toasts');
    for (const t of box.children) {
      if (t.dataset.msg === msg) { t.dataset.until = performance.now() + 2600; t.classList.remove('bump'); void t.offsetWidth; t.classList.add('bump'); return; }
    }
    const t = h('div', { class: 'toast', 'data-msg': msg }, msg);
    t.dataset.until = performance.now() + 2600 + msg.length * 25;
    box.append(t);
    while (box.children.length > 3) box.firstChild.remove();
  }
  function pickup(p) {
    if (!p.n) return;
    const box = $('pickups');
    let el = box.querySelector(`[data-id="${p.id}"]`);
    if (el) { el.dataset.n = +el.dataset.n + p.n; el.querySelector('span').textContent = `+${el.dataset.n} ${ITEMS[p.id].name}`; }
    else {
      el = h('div', { class: 'pick', 'data-id': p.id, 'data-n': p.n }, ic(p.id), h('span', null, `+${p.n} ${ITEMS[p.id].name}`));
      box.append(el);
      while (box.children.length > 5) box.firstChild.remove();
    }
    el.dataset.until = performance.now() + 2400;
  }
  function expire() {
    const now = performance.now();
    for (const box of [$('toasts'), $('pickups')]) {
      for (const t of [...box.children]) {
        if (+t.dataset.until < now && !t.classList.contains('out')) { t.classList.add('out'); setTimeout(() => t.remove(), 320); }
      }
    }
  }
  function flash(el, ms) {
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), ms);
  }
  function banner(text, sub) {
    const b = $('banner');
    b.replaceChildren(...[h('div', { class: 'big' }, text), sub && h('div', { class: 'sub' }, sub)].filter(Boolean));
    flash(b, 1900);
  }

  // ------------------------------------------------------------------ modals
  function openModal(name, data) {
    if (!BUILD[name]) return;
    Input.clear();
    modal = { name, data: data || {} };
    render(true);
    Sound.play('open');
  }
  function render(first) {
    const def = BUILD[modal.name](modal.data);
    modal.def = def;
    const box = $('modal');
    const body = box.querySelector('.body');
    const keep = first ? 0 : body.scrollTop;
    box.querySelector('h2').textContent = def.title;
    box.querySelector('.x').hidden = def.closable === false;
    box.querySelector('.box').className = 'box panel' + (def.wide ? ' wide' : '');
    body.replaceChildren(def.body);
    box.hidden = false;
    body.scrollTop = keep;
    if (first) {
      const f = def.focus ? body.querySelector(def.focus) : body.querySelector('button:not([disabled]), [tabindex]');
      (f || box.querySelector('.x')).focus({ preventScroll: true });
    }
  }
  function refresh() { if (modal) render(false); }
  function closeModal(force) {
    if (!modal) return;
    if (!force && modal.def.closable === false) return;
    const m = modal;
    modal = null;
    $('modal').hidden = true;
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    if (m.def.onClose) m.def.onClose();
  }

  function titheNote(due, bin) {
    const have = S.gold + bin, short = due - have;
    return h('div', { class: 'note ' + (short > 0 ? 'bad' : 'good') },
      h('b', null, `Tonight the Hollow takes its tithe of ${fmtGold(due)}. `),
      `You have ${fmtGold(S.gold)}${bin ? ` and ${fmtGold(bin)} in the shipping bin` : ''}. `,
      short > 0 ? h('b', null, `You are ${fmtGold(short)} short, and the farm will be lost.`) : 'That covers it.');
  }

  function itemRow(id, tier, title, sub, ...right) {
    return h('div', { class: 'item' }, ic(id, tier), h('div', { class: 'grow' }, h('div', { class: 'nm' }, title), sub && h('div', { class: 'dim' }, sub)), ...right);
  }

  const BUILD = {
    sleep() {
      const tonight = daysToTithe() === 0;
      return {
        title: 'Go to bed?',
        focus: '.primary',
        body: h('div', null,
          h('p', null, 'Everything in the shipping bin sells overnight, and watered crops grow.'),
          tonight && titheNote(titheDue(), shippedValue()),
          S.time < 17 * 60 && h('p', { class: 'dim' }, `It's only ${fmtTime(S.time)}. There's still time to work.`),
          row(btn('Not yet', () => closeModal(), 'ghost'), btn('Sleep', () => { closeModal(true); emit('endday', 'sleep'); }, 'primary'))),
      };
    },

    ship() {
      const bag = [];
      S.inv.forEach((s, i) => {
        if (!s || isTool(s.id) || !ITEMS[s.id].sell) return;
        bag.push(itemRow(s.id, 0, `${ITEMS[s.id].name} x${s.n}`, `${fmtGold(sellPrice(s.id))} each`,
          btn('Ship 1', () => { shipSlot(i, 1); refresh(); }, 'sm'),
          s.n > 1 && btn('All', () => { shipSlot(i, s.n); refresh(); }, 'sm')));
      });
      const inBin = S.shipped.map((b, k) => itemRow(b.id, 0, `${ITEMS[b.id].name} x${b.n}`, fmtGold(sellPrice(b.id) * b.n),
        btn('Take back', () => { unship(k); refresh(); }, 'sm ghost')));
      const produce = S.inv.some((s) => s && (ITEMS[s.id].kind === 'crop' || ITEMS[s.id].kind === 'forage'));
      return {
        title: 'Shipping bin', wide: true,
        body: h('div', null,
          h('p', { class: 'dim' }, 'Everything in the bin is sold overnight, while you sleep.'),
          daysToTithe() === 0 && titheNote(titheDue(), shippedValue()),
          h('div', { class: 'cols' },
            h('section', null, h('h3', null, 'Your bag'),
              produce && btn('Ship all crops and forage', () => {
                S.inv.forEach((s, i) => { if (s && (ITEMS[s.id].kind === 'crop' || ITEMS[s.id].kind === 'forage')) shipSlot(i, s.n); });
                refresh();
              }, 'primary wide'),
              bag.length ? h('div', { class: 'list' }, bag) : h('p', { class: 'dim' }, 'Nothing to sell.')),
            h('section', null, h('h3', null, 'In the bin'),
              inBin.length ? h('div', { class: 'list' }, inBin) : h('p', { class: 'dim' }, 'Empty.'),
              h('div', { class: 'total' }, 'Sells tonight for ', h('b', null, fmtGold(shippedValue())))))),
      };
    },

    shop(d) {
      const tab = d.tab || 'seeds';
      const tabs = h('div', { class: 'tabs', role: 'tablist' },
        [['seeds', 'Seeds'], ['goods', 'Supplies'], ['tools', 'Upgrades']].map(([k, l]) =>
          h('button', { type: 'button', role: 'tab', class: 'tab' + (k === tab ? ' on' : ''), 'aria-selected': k === tab ? 'true' : 'false', onclick: () => { Sound.play('click'); modal.data.tab = k; refresh(); } }, l)));
      let list;
      if (tab === 'tools') list = ['hoe', 'can', 'axe', 'pick', 'sickle'].map(toolRow);
      else {
        const entries = tab === 'seeds' ? S.shop.seeds : S.shop.goods;
        list = entries.length ? entries.map(shopRow) : [h('p', { class: 'dim' }, 'Nothing in stock this season.')];
      }
      return {
        title: "Peddler's stall", wide: true,
        body: h('div', null,
          h('div', { class: 'shophead' }, h('span', null, 'Your gold: ', h('b', { class: 'gold' }, fmtGold(S.gold))), S.sale && h('span', { class: 'tag good' }, 'Sale today: 30% off')),
          tabs,
          h('div', { class: 'list' }, list),
          h('p', { class: 'dim' }, tab === 'seeds' ? 'Stock changes each season. Seeds only grow in the seasons listed.' : 'Sell things by putting them in the shipping bin.')),
      };
    },

    shrine() {
      const n = seasonNo();
      const rows = [];
      for (let k = Math.max(0, n - 3); k <= Math.max(3, n + 1); k++) {
        const amt = k === n ? titheDue() : Math.round(titheBase(k) * M.titheMult / 10) * 10;
        const paid = k < S.tithesPaid;
        const status = paid ? 'Paid' : k === n ? (daysToTithe() === 0 ? 'Tonight' : `In ${plural(daysToTithe(), 'day')}`) : '';
        rows.push(h('tr', { class: paid ? 'paid' : k === n ? 'now' : '' },
          h('td', null, SEASONS[k % 4].name + (k >= 4 ? `, year ${Math.floor(k / 4) + 1}` : '')),
          h('td', null, fmtGold(amt)), h('td', null, status)));
      }
      const bl = S.blessings.map((id) => h('li', { class: BLESSINGS[id].cursed ? 'cursed' : '' }, h('b', null, BLESSINGS[id].name), ' ', BLESSINGS[id].desc));
      return {
        title: 'The Hollow shrine',
        body: h('div', null,
          h('p', null, 'Long ago your family struck a pact with the Hollow under the hill. At the end of every season it takes a tithe of gold, straight from your purse. Pay, and it grants a blessing. Fail, and it takes the farm.'),
          S.endless ? h('p', { class: 'dim' }, 'The pact is fulfilled, but you farm on. Each tithe you pay now is worth 3 more heirloom seeds.') : h('p', { class: 'dim' }, `Pay four tithes, one per season, to win. Paid so far: ${S.tithesPaid} of 4.`),
          h('table', { class: 'tithes' }, h('tbody', null, rows)),
          h('h3', null, `${S.heir.name}, ${TRAITS[S.heir.trait].name.toLowerCase()}`),
          h('p', { class: 'dim' }, TRAITS[S.heir.trait].desc),
          h('h3', null, 'Blessings'),
          bl.length ? h('ul', { class: 'bless' }, bl) : h('p', { class: 'dim' }, 'None yet. Pay a tithe, or find a relic deep in the Hollow.')),
      };
    },

    floors() {
      return {
        title: 'Into the Hollow',
        body: h('div', null,
          h('p', null, 'Pick a floor to start from. Every fifth floor has a waystone: touch it to start there next time.'),
          h('div', { class: 'row wrap' }, S.waystones.map((f) => btn(`Floor ${f}`, () => { closeModal(true); enterHollow(f); }, f === S.waystones[S.waystones.length - 1] ? 'primary' : '')))),
        focus: '.primary',
      };
    },

    bag(d) {
      const pick = d.pick != null ? d.pick : S.sel;
      const moving = d.moving;
      const onSlot = (i) => {
        Sound.play('click');
        if (moving != null) { if (moving !== i) swapSlots(moving, i); modal.data = { pick: i }; }
        else modal.data = { pick: i };
        refresh();
      };
      const grid = h('div', { class: 'grid' + (moving != null ? ' moving' : '') }, S.inv.map((s, i) =>
        h('button', {
          type: 'button', class: 'slot' + (i === pick ? ' pick' : '') + (i === S.sel ? ' sel' : '') + (i < HOTBAR ? ' hb' : ''),
          onclick: () => onSlot(i), 'aria-label': s ? `${itemName(s.id)}${s.n > 1 ? ' x' + s.n : ''}` : 'Empty slot',
        }, i < HOTBAR && h('span', { class: 'key' }, (i + 1) % 10), s && ic(s.id, tierOf(s.id)), s && s.n > 1 && h('span', { class: 'cnt' }, s.n))));
      const s = S.inv[pick];
      const det = s
        ? h('div', { class: 'detail' }, ic(s.id, tierOf(s.id), 'big'),
          h('div', { class: 'grow' },
            h('div', { class: 'nm' }, itemName(s.id) + (s.n > 1 ? ` x${s.n}` : '')),
            h('div', { class: 'dim' }, itemDesc(s.id)),
            !isTool(s.id) && ITEMS[s.id].sell ? h('div', { class: 'dim' }, `Sells for ${fmtGold(sellPrice(s.id))}.`) : null),
          h('div', { class: 'col' },
            btn(pick === S.sel ? 'Held' : 'Hold', () => {
              if (pick < HOTBAR) S.sel = pick; else { swapSlots(pick, S.sel); modal.data = { pick: S.sel }; }
              refreshHotbar(); refresh();
            }, pick === S.sel ? 'sm ghost' : 'sm', { disabled: pick === S.sel }),
            btn(moving != null ? 'Cancel' : 'Move', () => { modal.data = moving != null ? { pick } : { pick, moving: pick }; refresh(); }, 'sm ghost'),
            isFood(s.id) && btn('Eat', () => { eatSlot(pick); refresh(); }, 'sm')))
        : h('div', { class: 'detail dim' }, moving != null ? 'Choose a slot to move it to.' : 'Choose an item to see what it does.');
      const crafts = RECIPES.map((r) => {
        const ok = canCraft(r);
        return h('div', { class: 'item' + (ok ? '' : ' dimmed') }, ic(r.out),
          h('div', { class: 'grow' }, h('div', { class: 'nm' }, ITEMS[r.out].name + (r.n > 1 ? ` x${r.n}` : '')),
            h('div', { class: 'needs' }, Object.entries(r.need).map(([id, n]) => h('span', { class: invCount(id) >= n ? 'ok' : 'bad', title: ITEMS[id].name }, ic(id, 0, 'tiny'), `${invCount(id)}/${n}`)))),
          btn('Craft', () => { craft(r); refresh(); }, 'sm', { disabled: !ok, 'aria-label': 'Craft ' + ITEMS[r.out].name }));
      });
      return {
        title: 'Bag', wide: true,
        body: h('div', null,
          h('p', { class: 'dim' }, moving != null ? 'Moving: choose where it goes.' : 'Slots 1 to 0 are your hotbar. Hold an item to put it in your hand.'),
          grid, det,
          h('h3', null, 'Crafting'),
          h('div', { class: 'list' }, crafts)),
      };
    },

    blessing(d) {
      if (!S.offer) S.offer = blessingOffer();
      const cards = S.offer.map((id) => {
        const b = BLESSINGS[id];
        return h('button', { type: 'button', class: 'card' + (b.cursed ? ' cursed' : ''), onclick: () => { takeBlessing(id); finishBlessing(d); } },
          h('div', { class: 'cname' }, b.name), h('div', { class: 'cdesc' }, b.desc), b.cursed && h('div', { class: 'tag bad' }, 'Cursed pact'));
      });
      const canReroll = (S.fam.reroll || 0) > 0 && !S.offerRerolled && cards.length;
      const first = S.heir.name.split(' ')[0];
      return {
        title: d.source === 'relic' ? 'A relic of the Hollow' : 'The Hollow is satisfied', closable: false, wide: true,
        body: h('div', null,
          h('p', null, d.source === 'relic' ? 'Inside the chest lies an old charm, warm to the touch. Choose a blessing.' : `The tithe is paid. In return, the Hollow offers ${first} a blessing for the rest of this life. Choose one.`),
          cards.length ? h('div', { class: 'cards' }, cards) : h('p', null, 'You already carry every blessing there is.'),
          row(canReroll && btn('Reroll the choices', () => { S.offerRerolled = true; S.offer = blessingOffer(); refresh(); }, 'ghost'),
            !cards.length && btn('Continue', () => finishBlessing(d), 'primary'))),
      };
    },

    report() {
      const r = S.report;
      const parts = [];
      if (r.tithe && r.tithe.paid) parts.push(h('div', { class: 'note good big' }, `The Hollow took its tithe of ${fmtGold(r.tithe.due)}.`));
      if (r.ship && r.ship.length) {
        parts.push(h('h3', null, 'Shipped last night'),
          h('div', { class: 'list tight' }, r.ship.map((x) => h('div', { class: 'srow' }, ic(x.id), h('span', { class: 'grow' }, `${ITEMS[x.id].name} x${x.n}`), x.lucky && h('span', { class: 'tag good' }, 'Lucky x3'), h('b', null, fmtGold(x.v))))),
          h('div', { class: 'total' }, 'Total ', h('b', { class: 'gold' }, fmtGold(r.shipTotal))));
      }
      for (const l of r.lines) parts.push(h('p', null, l));
      if (r.first) {
        parts.push(h('ul', { class: 'tips' },
          h('li', null, 'Till grass with the hoe, plant seeds, then water them. Watered crops grow overnight.'),
          h('li', null, 'Harvest ripe crops and drop them in the shipping bin by the house. They sell while you sleep.'),
          h('li', null, 'The peddler south of the house sells seeds. The cave to the north-east leads into the Hollow: ore, gems, monsters.'),
          h('li', null, 'Watch your energy. Sleep before 2am, or you pass out and lose gold.')));
      } else {
        const w = { sun: 'Clear skies today.', rain: 'Rain today. Your crops are watered.', storm: 'A storm today. Your crops are watered.', snow: 'Snow today. Your crops are watered.' }[S.weather];
        parts.push(h('p', { class: 'dim' }, w));
      }
      const d = daysToTithe();
      parts.push(h('p', { class: d <= 1 ? 'warn' : 'dim' }, d === 0
        ? `The tithe of ${fmtGold(titheDue())} is taken tonight.`
        : `The next tithe, ${fmtGold(titheDue())}, is taken at the end of ${SEASONS[seasonIdx()].name} ${DAYS_PER_SEASON}, in ${plural(d, 'day')}.`));
      return {
        title: r.first ? `${S.heir.name} arrives` : seasonLine(),
        focus: '.primary',
        body: h('div', null, parts, row(btn('Start the day', () => closeModal(), 'primary'))),
        onClose: () => { S.report = null; saveRun(); afterNight(); },
      };
    },

    victory() {
      const seeds = runReward();
      return {
        title: 'The pact is fulfilled', closable: false,
        body: h('div', null,
          h('p', null, `${S.heir.name} has paid all four tithes. The Hollow falls quiet, and the farm is safe for another generation.`),
          stats(),
          h('p', null, `Retire now and pass the farm on with ${seeds} heirloom seeds. Or keep farming: the tithes keep growing, and each one you pay is worth 3 more seeds. Miss one and the run ends, but you keep what you earned.`),
          row(btn('Keep farming', () => { S.endless = true; resolvePending('victory'); }), btn('Retire', () => { closeModal(true); endRun('won'); }, 'primary'))),
      };
    },

    gameover(d) {
      return {
        title: 'The farm is lost', closable: false,
        body: h('div', null,
          h('p', null, `The Hollow came for its tithe of ${fmtGold(d.due)}, and ${S.heir.name} had only ${fmtGold(S.gold)}. The farm passes to the Hollow.`),
          stats(),
          h('div', { class: 'note good' }, h('img', { class: 'ic', src: Art.spriteURL(Art.heirloom(), 'heirloom'), alt: '' }), ` Your family keeps ${plural(d.seeds, 'heirloom seed')} from this life. Spend them on the next heir.`),
          row(btn('Continue', () => { closeModal(true); showTitle('family'); }, 'primary'))),
      };
    },

    pause() {
      const tog = (label, on, set) => h('label', { class: 'toggle' }, h('input', { type: 'checkbox', checked: on, onchange: (e) => set(e.target.checked) }), h('span', null, label));
      return {
        title: 'Paused',
        body: h('div', null,
          controlsHelp(),
          h('div', { class: 'row wrap left' }, tog('Sound effects', Sound.sfx, (v) => Sound.setSfx(v)), tog('Music', Sound.music, (v) => Sound.setMusic(v))),
          h('div', { class: 'row wrap' },
            btn('How to play', () => openModal('help', { back: 'pause' }), 'ghost'),
            btn('Quit to title', () => openModal('confirm', { kind: 'quit' }), 'ghost'),
            btn('Give up this run', () => openModal('confirm', { kind: 'giveup' }), 'ghost danger'),
            btn('Resume', () => closeModal(), 'primary'))),
      };
    },

    confirm(d) {
      const quit = d.kind === 'quit';
      return {
        title: quit ? 'Quit to the title?' : 'Give up this run?',
        body: h('div', null,
          h('p', null, quit
            ? 'The game saves every morning. Anything you did since this morning will be lost.'
            : `${S.heir.name}'s run ends now. Your family keeps ${plural(runReward('gave up'), 'heirloom seed')}.`),
          row(btn('Go back', () => openModal('pause'), 'ghost'),
            btn(quit ? 'Quit' : 'Give up', () => { closeModal(true); if (quit) showTitle('main'); else endRun('gave up'); }, 'primary danger'))),
      };
    },

    help(d) {
      return {
        title: 'How to play',
        body: h('div', null, helpContent(), row(btn(d.back ? 'Back' : 'Close', () => (d.back ? openModal(d.back) : closeModal()), 'primary'))),
        onClose: null,
      };
    },
  };

  function shopRow(e) {
    const it = ITEMS[e.id];
    const price = priceOf(e.base);
    const out = e.qty === 0;
    const can = (n) => !out && S.gold >= price * Math.min(n, e.qty == null ? n : e.qty);
    const r = itemRow(e.id, 0, h('span', null, it.name, e.qty != null && h('span', { class: 'n' }, out ? ' (sold out)' : ` (${e.qty} left)`)), it.desc || itemDesc(e.id),
      h('div', { class: 'price' }, fmtGold(price)),
      btn('Buy', () => { buy(e, 1); refresh(); }, 'sm', { disabled: !can(1), 'aria-label': 'Buy one ' + it.name }),
      it.kind === 'seed' && btn('x5', () => { buy(e, 5); refresh(); }, 'sm', { disabled: !can(5), 'aria-label': 'Buy five ' + it.name }));
    if (out) r.classList.add('dimmed');
    return r;
  }
  function toolRow(t) {
    const tier = S.tools[t];
    const c = upgradeCost(t);
    if (!c) return itemRow(t, tier, itemName(t), 'Fully upgraded. ' + toolText(t, tier));
    const have = invCount(c.ore);
    const ok = S.gold >= c.gold && have >= c.n;
    return itemRow(t, tier, `${itemName(t)} to ${TIER_NAMES[c.tier].toLowerCase()}`, toolText(t, c.tier),
      h('div', { class: 'price' }, fmtGold(c.gold), h('div', { class: have >= c.n ? 'ok' : 'bad' }, ic(c.ore, 0, 'tiny'), ` ${have}/${c.n}`)),
      btn('Upgrade', () => { upgradeTool(t); refresh(); refreshHotbar(); }, 'sm', { disabled: !ok, 'aria-label': 'Upgrade ' + itemName(t) }));
  }

  function stats() {
    return h('div', { class: 'stats' },
      h('div', null, h('b', null, S.tithesPaid), h('span', null, 'tithes paid')),
      h('div', null, h('b', null, fmtGold(S.earned)), h('span', null, 'earned')),
      h('div', null, h('b', null, S.stats.harvested), h('span', null, 'crops harvested')),
      h('div', null, h('b', null, S.deepest || '-'), h('span', null, 'deepest floor')),
      h('div', null, h('b', null, S.stats.monsters), h('span', null, 'monsters beaten')),
      h('div', null, h('b', null, S.blessings.length), h('span', null, 'blessings')));
  }

  function controlsHelp() {
    return h('div', { class: 'controls' },
      h('h3', null, 'Controls'),
      h('dl', null,
        h('dt', null, 'Move'), h('dd', null, 'WASD or arrow keys. On touch: drag on the left side.'),
        h('dt', null, 'Use'), h('dd', null, 'Space or left click: use what you hold, harvest, open. On touch: Use, or tap a tile beside you.'),
        h('dt', null, 'Talk / look'), h('dd', null, 'E or right click: check a crop, climb a ladder. On touch: Act.'),
        h('dt', null, 'Hotbar'), h('dd', null, '1 to 0, Q and R, or the mouse wheel.'),
        h('dt', null, 'Eat'), h('dd', null, 'F eats what you hold.'),
        h('dt', null, 'Bag'), h('dd', null, 'Tab, I or B. Esc pauses. M mutes.')));
  }

  function helpContent() {
    return h('div', { class: 'help' },
      h('h3', null, 'The pact'),
      h('p', null, 'Each season lasts 7 days. At the end of the 7th day, the Hollow takes a tithe of gold. Pay all four tithes, spring to winter, to win. Fail to pay one, and the farm is lost and the run is over.'),
      h('h3', null, 'Farming'),
      h('p', null, 'Till grass with the hoe, plant seeds, and water them. Watered crops grow overnight. Crops only grow in their seasons, and wither when the season turns. Put harvests in the shipping bin: they sell while you sleep.'),
      h('h3', null, 'The Hollow'),
      h('p', null, 'The cave in the north-east leads down into the Hollow. Break rocks for ore and gems, and find ladders to go deeper. Monsters live there: the sickle fights them. Ore upgrades your tools at the peddler. Every fifth floor holds a waystone and a relic chest with a blessing.'),
      h('h3', null, 'Blessings'),
      h('p', null, 'Every tithe you pay earns a blessing that lasts for the rest of the run. Choose them to build a strategy: a vast field, a fortune from gems, or something stranger.'),
      h('h3', null, 'Heirs and family'),
      h('p', null, 'When a run ends, your family keeps heirloom seeds. Spend them on upgrades that help every heir after. Each new heir has a trait of their own.'),
      controlsHelp());
  }

  // ------------------------------------------------------------------ the night and the morning
  function fade(on, ms, cb) {
    const f = $('fade');
    f.style.transitionDuration = ms + 'ms';
    f.classList.toggle('on', on);
    if (cb) setTimeout(cb, ms);
  }

  function onEndDay(reason) {
    if (RT.busy || screen !== 'game' || !S || S.demo) return;
    RT.busy = true;
    Input.clear();
    closeModal(true);
    if (reason === 'faint') banner('You collapse...');
    else if (reason === 'passout') banner('You pass out...');
    fade(true, reason === 'sleep' ? 700 : 1300, () => {
      const due = daysToTithe() === 0 ? titheDue() : 0;
      endDay(reason);
      emit('loc'); emit('groundAll');
      cache.held = null;
      for (const el of $('hotbar').children) el.dataset.k = '';
      refreshHotbar();
      if (S.over === 'lost') {
        Sound.play('lose');
        const seeds = finishRun('lost');
        openModal('gameover', { due, seeds });
        return;
      }
      if (S.report && S.report.tithe) Sound.play('tithe'); else Sound.play('morning');
      afterNight();
    });
  }

  /** Walk through what the night left behind: the report, a victory, blessings. Then start the day. */
  function afterNight() {
    if (S.report) { openModal('report'); return; }
    if (S.pending.length) {
      const k = S.pending[0];
      if (k === 'victory') { Sound.play('win'); openModal('victory'); return; }
      if (k === 'blessing') { openModal('blessing', { source: 'tithe' }); return; }
      S.pending.shift();
      return afterNight();
    }
    RT.busy = false;
    fade(false, 700);
    if (dayInSeason() === 1 && S.day > 1) banner(SEASONS[seasonIdx()].name, `Year ${yearNo()}`);
  }
  function resolvePending(k) {
    const i = S.pending.indexOf(k);
    if (i >= 0) S.pending.splice(i, 1);
    saveRun();
    closeModal(true);
    afterNight();
  }
  function finishBlessing(d) {
    S.offer = null; S.offerRerolled = false;
    if (d.source === 'relic') { closeModal(true); return; }
    resolvePending('blessing');
  }

  function endRun(outcome) {
    const seeds = finishRun(outcome);
    showTitle('family', { ended: outcome, seeds, name: S.heir.name });
  }

  // ------------------------------------------------------------------ title, heirs and family
  const TITLE = {
    main() {
      const save = hasSave() ? Store.get(RUN_KEY) : null;
      const sub = save ? `${save.heir.name}, ${SEASONS[seasonIdx(save.day)].name} ${dayInSeason(save.day)}` : '';
      return h('div', { class: 'menu' },
        h('h1', null, 'Hollow Acre'),
        h('p', { class: 'tag' }, 'A farming roguelike. Grow, dig and sell enough to pay the Hollow its tithe each season, or lose the farm.'),
        h('div', { class: 'col' },
          save && btn(h('span', null, 'Continue', h('small', null, sub)), () => startSaved(), 'primary big'),
          btn('New heir', () => showTitle('heirs'), save ? 'big' : 'primary big'),
          btn(h('span', null, 'Family', FAM.seeds ? h('small', null, plural(FAM.seeds, 'heirloom seed')) : null), () => showTitle('family'), 'big'),
          btn('How to play', () => showTitle('help'), 'big ghost')),
        h('p', { class: 'fam' }, `The ${FAM.surname} family` + (FAM.runs ? ` · ${plural(FAM.runs, 'heir')} · ${plural(FAM.wins, 'win')}` : '')));
    },

    heirs() {
      if (!cache.heirs) cache.heirs = rollHeirs(3);
      const warn = hasSave();
      return h('div', { class: 'menu wide' },
        h('h2', null, 'Choose an heir'),
        h('p', { class: 'tag' }, warn ? 'Starting a new heir ends the run in progress.' : 'Each heir brings one trait to the farm.'),
        h('div', { class: 'cards' }, cache.heirs.map((he) => h('button', {
          type: 'button', class: 'card heir', onclick: () => { Sound.play('click'); if (warn) { const s = Store.get(RUN_KEY); if (s) { S = s; computeMods(); finishRun('abandoned'); } } startNew(he); },
        },
        h('img', { class: 'portrait', src: portraitURL(he.look), alt: '' }),
        h('div', { class: 'cname' }, he.name),
        h('div', { class: 'ctrait' }, TRAITS[he.trait].name),
        h('div', { class: 'cdesc' }, TRAITS[he.trait].desc)))),
        h('div', { class: 'row' }, btn('Back', () => showTitle('main'), 'ghost'), btn('Other heirs', () => { cache.heirs = null; showTitle('heirs'); }, 'ghost')));
    },

    family(d) {
      const ups = META_UPGRADES.map((u) => {
        const lv = famLv(u.id), cost = famCost(u);
        return h('div', { class: 'item' },
          h('div', { class: 'grow' },
            h('div', { class: 'nm' }, u.name, h('span', { class: 'pips', 'aria-label': `level ${lv} of ${u.cost.length}` }, u.cost.map((_, k) => h('i', { class: k < lv ? 'on' : '' })))),
            h('div', { class: 'dim' }, u.desc)),
          cost == null ? h('span', { class: 'tag good' }, 'Done')
            : btn(h('span', null, h('img', { class: 'ic tiny', src: Art.spriteURL(Art.heirloom(), 'heirloom'), alt: '' }), ' ' + cost), () => { if (buyFamily(u.id)) { Sound.play('upgrade'); showTitle('family', d); } }, 'sm', { disabled: FAM.seeds < cost, 'aria-label': `Buy ${u.name} for ${cost} heirloom seeds` }));
      });
      const hist = FAM.history.slice(0, 8).map((r) => h('div', { class: 'item' },
        h('img', { class: 'portrait sm', src: portraitURL(r.look), alt: '' }),
        h('div', { class: 'grow' }, h('div', { class: 'nm' }, r.name), h('div', { class: 'dim' }, `${TRAITS[r.trait].name}. ${outcomeText(r)}`)),
        h('span', { class: 'tag' }, '+' + r.seeds)));
      return h('div', { class: 'menu wide' },
        h('h2', null, `The ${FAM.surname} family`),
        d && d.ended && h('div', { class: 'note ' + (d.ended === 'won' ? 'good' : '') }, `${d.name}'s story is over. The family keeps ${plural(d.seeds, 'heirloom seed')}.`),
        h('p', { class: 'seeds' }, h('img', { class: 'ic', src: Art.spriteURL(Art.heirloom(), 'heirloom'), alt: '' }), ' ', h('b', null, FAM.seeds), ' heirloom seeds to spend'),
        h('div', { class: 'list scroll' }, ups),
        hist.length ? h('h3', null, 'Past heirs') : null,
        hist.length ? h('div', { class: 'list' }, hist) : null,
        h('div', { class: 'row' }, btn('Back', () => showTitle('main'), 'ghost'), btn('New heir', () => showTitle('heirs'), 'primary')));
    },

    help() {
      return h('div', { class: 'menu wide' }, h('h2', null, 'How to play'), helpContent(), h('div', { class: 'row' }, btn('Back', () => showTitle('main'), 'primary')));
    },
  };

  function outcomeText(r) {
    const when = `${SEASONS[r.season].name}, day ${r.day}`;
    if (r.outcome === 'won') return `Paid all four tithes and retired. Earned ${fmtGold(r.earned)}.`;
    if (r.outcome === 'lost' && r.won) return `Fulfilled the pact, farmed on, and fell at the end of ${SEASONS[r.season].name} after ${plural(r.tithes, 'tithe')}.`;
    if (r.outcome === 'lost') return `Lost the farm at the end of ${SEASONS[r.season].name}, after ${plural(r.tithes, 'tithe')} paid.`;
    if (r.outcome === 'gave up') return `Gave up on ${when}, after ${plural(r.tithes, 'tithe')}.`;
    return `Left the farm on ${when}, after ${plural(r.tithes, 'tithe')}.`;
  }

  function showTitle(view, data) {
    screen = 'title';
    closeModal(true);
    RT.busy = false;
    $('hud').hidden = true;
    document.body.classList.remove('playing');
    if (!S || !S.demo) makeDemo();
    Sound.setMood('title');
    const el = $('title');
    el.hidden = false;
    el.replaceChildren(TITLE[view](data));
    el.scrollTop = 0;
    fade(false, 500);
    const f = el.querySelector('button.primary, button');
    if (f) f.focus({ preventScroll: true });
  }

  function makeDemo() {
    const si = FAM.runs % 4;
    const farm = genFarm((0x9e3779b1 ^ (FAM.runs * 7919)) >>> 0);
    const crops = Object.keys(CROPS).filter((id) => CROPS[id].seasons.includes(si) && !CROPS[id].hollow);
    for (let y = 11; y <= 14; y++) {
      for (let x = 13; x <= 19; x++) {
        const i = y * farm.w + x;
        if (farm.ground[i] !== G_GRASS || structIn(farm, x, y)) continue;
        farm.ground[i] = G_SOIL; farm.wet[i] = (x + y) % 3 ? 1 : 0;
        farm.obj[i] = { t: 'crop', c: crops[(x >> 1) % crops.length], g: 2 + ((x * 7 + y * 3) % 3) };
      }
    }
    S = { demo: true, demoSeason: si, loc: 'farm', farm, hol: null, time: 9.5 * 60, weather: si === 3 ? 'snow' : 'sun', day: 1 + si * 7, p: { x: 16 * TILE, y: 12 * TILE, dir: 0 } };
    emit('loc');
    cache.demoT = 0;
  }

  function startNew(heir) {
    cache.heirs = null;
    Render.setCamOverride(null);
    newRun(heir);
    enterGame();
  }
  function startSaved() {
    if (!loadRun()) { showTitle('main'); return; }
    Render.setCamOverride(null);
    enterGame();
  }
  function enterGame() {
    screen = 'game';
    $('title').hidden = true;
    $('title').replaceChildren();
    $('hud').hidden = false;
    document.body.classList.add('playing');
    cache.held = null;
    for (const el of $('hotbar').children) el.dataset.k = '';
    emit('loc'); emit('groundAll');
    refreshHotbar();
    updateHud();
    RT.busy = true;
    fade(true, 0);
    setTimeout(afterNight, 60);
  }

  function eatHeld() {
    const s = selItem();
    if (s && isFood(s.id)) { eatSlot(S.sel); return; }
    const i = S.inv.findIndex((x) => x && isFood(x.id) && ITEMS[x.id].kind !== 'seed');
    if (i < 0) { toast('You have nothing to eat.'); return; }
    eatSlot(i);
  }

  // ------------------------------------------------------------------ wiring
  function init() {
    buildHud();
    $('modal').querySelector('.x').addEventListener('click', () => { Sound.play('click'); closeModal(); });
    $('modal').addEventListener('pointerdown', (e) => { if (e.target === $('modal') && modal && modal.def.closable !== false) closeModal(); });
    Bus.on('toast', toast);
    Bus.on('pickup', pickup);
    Bus.on('banner', (t) => banner(t));
    Bus.on('inv', () => refreshHotbar());
    Bus.on('open', (name, data) => { if (screen === 'game' && !RT.busy) openModal(name, data); });
    Bus.on('endday', onEndDay);
    Bus.on('cmd', (k, v) => {
      if (k === 'close') { closeModal(); return; }
      if (screen !== 'game' || !S || S.demo || RT.busy) return;
      if (k === 'hot') { S.sel = v; refreshHotbar(); }
      else if (k === 'hotStep') { S.sel = (S.sel + v + HOTBAR) % HOTBAR; refreshHotbar(); }
      else if (k === 'bag') openModal('bag');
      else if (k === 'pause') openModal('pause');
      else if (k === 'eat') eatHeld();
      else if (k === 'mute') toast(Sound.toggleAll() ? 'Sound on.' : 'Sound off.');
    });
  }

  function tick(dt) {
    expire();
    if (screen === 'title' && S && S.demo) {
      cache.demoT = (cache.demoT || 0) + dt;
      const t = cache.demoT;
      Render.setCamOverride({ x: 20 * TILE + Math.sin(t * 0.05) * 10 * TILE, y: 11 * TILE + Math.sin(t * 0.037) * 3 * TILE });
      return;
    }
    if (screen !== 'game' || !S || S.demo) return;
    tick10 += dt;
    if (tick10 > 0.1) { tick10 = 0; updateHud(); }
    // Music follows the place and the hour.
    const night = S.time >= 20 * 60;
    Sound.setMood(S.loc === 'hollow' ? 'hollow' : night ? 'night' : SEASONS[seasonIdx()].id);
  }

  return {
    init, tick, showTitle, openModal, closeModal, refresh, toast,
    get screen() { return screen; },
    modalName: () => (modal ? modal.name : null),
    blocking: () => !!modal || screen !== 'game' || RT.busy,
    startNew, startSaved, enterGame,
  };
})();
