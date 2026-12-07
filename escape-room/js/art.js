/*
 * Smaller on the Inside: the drawings.
 *
 * Every function returns an SVG string. The room is a real one-point perspective
 * projection of a 16 x 10 x 9 box seen through its glass front, which fills a
 * 1600 x 1000 picture. The model on the workbench draws its front face by calling
 * room() again, smaller, so the room really does contain itself.
 */
(function (root) {
  'use strict';
  const E = root.Engine;

  // ------------------------------------------------------------ projection
  const F = 11, K = 1100, EYE = 5.6, VX = 800, VY = 440;
  const kz = (z) => K / (F + z);
  const P = (x, y, z) => { const k = kz(z); return [VX + x * k, VY - (y - EYE) * k]; };
  const n1 = (v) => Math.round(v * 10) / 10;
  const pt = (p) => n1(p[0]) + ',' + n1(p[1]);
  const poly = (ps, a) => '<polygon points="' + ps.map(pt).join(' ') + '" ' + (a || '') + '/>';
  const q3 = (ps, a) => poly(ps.map((p) => P(p[0], p[1], p[2])), a);
  const side = (X, zy, a) => poly(zy.map(([z, y]) => P(X, y, z)), a);
  const flat = (Y, xz, a) => poly(xz.map(([x, z]) => P(x, Y, z)), a);
  const ring = (n, f) => Array.from({ length: n }, (_, i) => f((i / n) * Math.PI * 2));
  const sideEll = (X, zc, yc, rz, ry, a, n) => side(X, ring(n || 28, (t) => [zc + rz * Math.cos(t), yc + ry * Math.sin(t)]), a);
  const flatEll = (Y, xc, zc, rx, rz, a, n) => flat(Y, ring(n || 32, (t) => [xc + rx * Math.cos(t), zc + rz * Math.sin(t)]), a);
  // A billboard: drawn flat and facing you, 100 units to a room unit, y pointing down.
  const bb = (x, y, z, inner, a) => {
    const p = P(x, y, z);
    return '<g transform="translate(' + n1(p[0]) + ' ' + n1(p[1]) + ') scale(' + (kz(z) / 100).toFixed(4) + ')"' + (a ? ' ' + a : '') + '>' + inner + '</g>';
  };

  const R = (x, y, w, h, a) => '<rect x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(h) + '" ' + (a || '') + '/>';
  const Ci = (x, y, r, a) => '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + n1(r) + '" ' + (a || '') + '/>';
  const El = (x, y, rx, ry, a) => '<ellipse cx="' + n1(x) + '" cy="' + n1(y) + '" rx="' + n1(rx) + '" ry="' + n1(ry) + '" ' + (a || '') + '/>';
  const Pa = (d, a) => '<path d="' + d + '" ' + (a || '') + '/>';
  const T = (x, y, s, a) => '<text x="' + n1(x) + '" y="' + n1(y) + '" ' + (a || '') + '>' + s + '</text>';
  const G = (inner, a) => '<g ' + (a || '') + '>' + inner + '</g>';
  const fill = (c) => 'fill="' + c + '"';

  const C = {
    beam: '#3d2c22', crown: '#e4d8bd', crownSh: '#a99a7a',
    wall1: '#2c574a', wall2: '#346656', pin: '#d8b45a',
    dado: '#70492b', wains: '#4a301d', panel: '#583a24', panelHi: '#7a5434', skirt: '#33210f',
    board: '#5e3c20',
    bench: '#b07a43', benchFront: '#82552f', benchDark: '#5b3a1f',
    ward: '#6a3824', wardSide: '#552c1b', wardPanel: '#7a442c', wardDark: '#3f2013',
    stone: '#d8ccb1', stoneSh: '#a89a7c', soot: '#150f0b',
    rug: '#8e2e2a', rugGold: '#d2a043', rugNavy: '#26324c',
    cat: '#e2893a', catDark: '#a95522', catLight: '#f7dcb3',
    paper: '#f4ecd8', ink: '#2b2118',
    chest: '#2f4f7a', chestDark: '#203a5e',
    ext: '#a7cdc6', extLine: '#86b1a9', trim: '#efe7d3', slate: '#4a5361', slateDark: '#353c48', brick: '#9c4a35',
    frame: '#1d2a25', gold: '#d8b45a',
  };

  // ---------------------------------------------------------------- model
  // The model's front face is 1720 x 1120 model units with the room inside at
  // (60, 60), 1600 x 1000. It stands on the workbench, its front at z = 3.9.
  const MZ = 3.9, MS = 2.1 / 1600, MY = 3.06;
  const MW = { front: 1720, back: 1720, right: 1020, left: 1020 };
  const M1 = kz(MZ) * MS;                                  // screen px per model unit
  const MY0 = P(0, MY + 1200 * MS, MZ)[1];                 // screen y of the body top
  const GLASS = { x: VX - 800 * M1, y: MY0 + 60 * M1, w: 1600 * M1, h: 1000 * M1 };

  // ----------------------------------------------------------- animation
  function an(c, name, dur) { return c.anim ? c.anim(name, dur) : null; }
  function aAttr(c, name, dur, cls) {
    const el = an(c, name, dur);
    return el == null ? '' : ' class="' + cls + '" style="animation-delay:-' + Math.round(el) + 'ms"';
  }
  const lodOf = (px) => (px > 0.2 ? 2 : px > 0.026 ? 1 : 0);

  // ----------------------------------------------------------------- defs
  function defs() {
    return '<defs>' +
      '<linearGradient id="g-floor" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#b07a46"/><stop offset="1" stop-color="#6a4627"/></linearGradient>' +
      '<linearGradient id="g-ceil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1411"/><stop offset="1" stop-color="#33261e"/></linearGradient>' +
      '<radialGradient id="g-lamp"><stop offset="0" stop-color="#ffd68c" stop-opacity=".46"/><stop offset=".45" stop-color="#ffc36a" stop-opacity=".13"/><stop offset="1" stop-color="#ffb24d" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="g-fireglow"><stop offset="0" stop-color="#ff9a3c" stop-opacity=".5"/><stop offset=".5" stop-color="#ff7a2a" stop-opacity=".14"/><stop offset="1" stop-color="#ff6a1f" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="g-vig" cx=".5" cy=".46" r=".78"><stop offset=".55" stop-color="#0a0705" stop-opacity="0"/><stop offset="1" stop-color="#0a0705" stop-opacity=".66"/></radialGradient>' +
      '<linearGradient id="g-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7de91"/><stop offset=".5" stop-color="#cf9f48"/><stop offset="1" stop-color="#86621f"/></linearGradient>' +
      '<linearGradient id="g-iron" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8d939a"/><stop offset=".5" stop-color="#4f555c"/><stop offset="1" stop-color="#2a2e33"/></linearGradient>' +
      '<linearGradient id="g-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2b8"/><stop offset=".55" stop-color="#e3b650"/><stop offset="1" stop-color="#a77822"/></linearGradient>' +
      '<linearGradient id="g-mirror" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d4e0e1"/><stop offset=".55" stop-color="#93a9ad"/><stop offset="1" stop-color="#5f7478"/></linearGradient>' +
      '<linearGradient id="g-sheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".055"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      shaft('g-shaft0', '#ffe3a8') + shaft('g-shaft1', '#ffb778') + shaft('g-shaft2', '#a9c2ff') + shaft('g-shaft3', '#ffd79e') +
      '<radialGradient id="g-fog"><stop offset="0" stop-color="#f4f1ea" stop-opacity=".66"/><stop offset=".7" stop-color="#f4f1ea" stop-opacity=".4"/><stop offset="1" stop-color="#f4f1ea" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="g-flame" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff3b8"/><stop offset=".35" stop-color="#ffb447"/><stop offset="1" stop-color="#e2502a"/></linearGradient>' +
      '<linearGradient id="g-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b98a52" stop-opacity=".9"/><stop offset="1" stop-color="#d9c7a4" stop-opacity=".7"/></linearGradient>' +
      '<linearGradient id="g-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1120"/><stop offset="1" stop-color="#28304c"/></linearGradient>' +
      '<linearGradient id="g-slate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a6372"/><stop offset="1" stop-color="#3b424e"/></linearGradient>' +
      '<radialGradient id="g-warm"><stop offset="0" stop-color="#ffd9a0" stop-opacity=".9"/><stop offset="1" stop-color="#ff9c4a" stop-opacity="0"/></radialGradient>' +
      '<clipPath id="cp-win"><rect width="300" height="420"/></clipPath>' +
      '<clipPath id="cp-room"><rect width="1600" height="1000"/></clipPath>' +
      '<clipPath id="cp-view"><rect width="1000" height="700"/></clipPath>' +
      '<mask id="m-fog" maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="1000"><rect width="1600" height="1000" fill="#fff"/>' + fogWriting('#000') + '</mask>' +
      '<path id="arc-a" d="M250 196 Q640 40 1030 196"/>' +
      '</defs>';
  }
  function shaft(id, col) {
    return '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + col + '" stop-opacity=".42"/><stop offset="1" stop-color="' + col + '" stop-opacity="0"/></linearGradient>';
  }

  // ------------------------------------------------------------- symbols
  // Thimble, needle, spool, scissors, in a 100 x 100 box centred on 0,0.
  function sym(name, col, w) {
    const st = 'fill="none" stroke="' + col + '" stroke-width="' + (w || 7) + '" stroke-linecap="round" stroke-linejoin="round"';
    switch (name) {
      case 'thimble':
        return Pa('M-27 36 L-27 6 Q-27 -38 0 -40 Q27 -38 27 6 L27 36 Z', st) + Pa('M-31 36 L31 36', st) +
          Ci(-9, -14, 3.5, fill(col)) + Ci(9, -14, 3.5, fill(col)) + Ci(0, -26, 3.5, fill(col)) + Ci(-12, 4, 3.5, fill(col)) + Ci(12, 4, 3.5, fill(col)) + Ci(0, 4, 3.5, fill(col));
      case 'needle':
        return Pa('M-36 38 L30 -28', st) + El(35, -33, 11, 5, st + ' transform="rotate(-45 35 -33)"');
      case 'spool':
        return R(-32, -40, 64, 12, st + ' rx="3"') + R(-32, 28, 64, 12, st + ' rx="3"') + Pa('M-20 -26 L-20 26 M20 -26 L20 26 M-20 -14 L20 -6 M-20 -2 L20 6 M-20 10 L20 18', st);
      default:
        return Ci(-18, 26, 12, st) + Ci(18, 26, 12, st) + Pa('M-10 16 L22 -40 M10 16 L-22 -40', st) + Ci(0, 6, 3.5, fill(col));
    }
  }

  // --------------------------------------------------------------- room
  function room(ctx) {
    const lod = lodOf(ctx.px * (ctx.boost || 1));
    const c = Object.assign({}, ctx, { lod });
    return shell(c) + backWall(c) + leftWall(c) + rightWall(c) + floorThings(c) + lamp(c) +
      lighting(c) + glassFront(c) + (ctx.interactive ? hotspots(c) : '');
  }

  function shell(c) {
    let o = q3([[-8, 10, 0], [8, 10, 0], [8, 10, 9], [-8, 10, 9]], 'fill="url(#g-ceil)"');
    if (c.lod) for (const x of [-5.6, -1.9, 1.9, 5.6]) o += q3([[x - 0.3, 10, 0], [x + 0.3, 10, 0], [x + 0.3, 10, 9], [x - 0.3, 10, 9]], fill(C.beam));
    o += q3([[-8, 0, 0], [8, 0, 0], [8, 0, 9], [-8, 0, 9]], 'fill="url(#g-floor)"');
    if (c.lod > 1) {
      let d = '';
      for (let x = -7.2; x < 8; x += 0.8) d += 'M' + pt(P(x, 0, 0)) + 'L' + pt(P(x, 0, 9));
      for (let i = 0; i < 20; i++) {
        const x = -8 + i * 0.8;
        for (let z = (i % 3) * 1.1 + 0.6; z < 9; z += 3.3) d += 'M' + pt(P(x, 0, z)) + 'L' + pt(P(x + 0.8, 0, z));
      }
      o += Pa(d, 'stroke="' + C.board + '" stroke-width="1.6" opacity=".55"');
    }
    return o + wall(c, 'left') + wall(c, 'right') + wall(c, 'back');
  }

  function wall(c, which) {
    const map = which === 'back' ? (a, y) => [a, y, 9] : which === 'left' ? (a, y) => [-8, y, a] : (a, y) => [8, y, a];
    const a0 = which === 'back' ? -8 : 0, a1 = which === 'back' ? 8 : 9;
    const quad = (u0, u1, y0, y1, at) => q3([map(u0, y0), map(u1, y0), map(u1, y1), map(u0, y1)], at);
    let o = quad(a0, a1, 3, 10, fill(C.wall1));
    if (c.lod) {
      for (let u = a0; u < a1 - 0.01; u += 1) o += quad(u, Math.min(u + 0.5, a1), 3.05, 9.5, fill(C.wall2));
      if (c.lod > 1) {
        let d = '';
        for (let u = a0 + 0.5; u < a1; u += 1) d += 'M' + pt(P(...map(u, 3.05))) + 'L' + pt(P(...map(u, 9.5)));
        o += Pa(d, 'stroke="' + C.pin + '" stroke-width="1.2" opacity=".28"');
      }
    }
    o += quad(a0, a1, 9.5, 10, fill(C.crown)) + quad(a0, a1, 9.5, 9.64, fill(C.crownSh));
    o += quad(a0, a1, 0.3, 2.85, fill(C.wains));
    if (c.lod) {
      for (let u = a0 + 0.2; u < a1 - 1; u += 1.6) {
        o += quad(u, u + 1.25, 0.55, 2.6, fill(C.panel));
        if (c.lod > 1) o += quad(u, u + 1.25, 2.52, 2.6, fill(C.panelHi));
      }
    }
    o += quad(a0, a1, 2.85, 3.08, fill(C.dado)) + quad(a0, a1, 0, 0.3, fill(C.skirt));
    if (which !== 'back') o += quad(a0, a1, 0, 10, 'fill="#000" opacity=".2"');
    return o;
  }

  // ----------------------------------------------------------- back wall
  function backWall(c) {
    return pegboard(c) + shelf(c) + windowBW(c) + bb(1.0, 7.4, 9, clockFace(0, 0, 85, 'room', c.lod)) + doorBW(c) + samplerBW(c);
  }

  function pegboard(c) {
    let i = R(0, 0, 280, 190, 'rx="6" fill="#a9845a" stroke="#6f5233" stroke-width="5"');
    if (c.lod > 1) {
      let d = '';
      for (let x = 22; x < 270; x += 24) for (let y = 20; y < 180; y += 24) d += 'M' + x + ' ' + y + 'h.1';
      i += Pa(d, 'stroke="#6f5233" stroke-width="5" stroke-linecap="round" opacity=".5"');
    }
    if (c.lod) {
      const out = 'fill="none" stroke="#f4ecd8" stroke-width="15" stroke-linejoin="round" stroke-linecap="round" opacity=".35"';
      const sc = 'transform="translate(56 96) scale(.85) rotate(-18)"';
      i += G(sym('scissors', '#f4ecd8', 22), sc + ' opacity=".35"') + G(sym('scissors', '#3b3f45', 9), sc);
      i += Pa('M104 46 L116 146 L128 46', out) + Pa('M104 46 L116 146 L128 46', 'fill="none" stroke="#9aa0a8" stroke-width="7" stroke-linejoin="round"');
      i += R(146, 66, 92, 52, 'rx="6" fill="#f4ecd8" opacity=".3"');
      i += R(150, 72, 62, 30, fill('#c9ced4')) + Pa('M150 102 l6 9 l6 -9 l6 9 l6 -9 l6 9 l6 -9 l6 9 l6 -9 l6 9 l6 -9', 'fill="none" stroke="#c9ced4" stroke-width="3"') + R(208, 66, 24, 42, 'rx="6" fill="#7a4a2a"');
      i += Pa('M258 34 L258 160', out) + El(258, 30, 7, 10, out);
    }
    return bb(-7.4, 5.4, 9, i);
  }

  function shelf(c) {
    const jars = [['#2c6b56', 'Likeness'], ['#e2893a', 'Ginger'], ['#c9ced4', 'Silver'], ['#1c1c1c', 'Black'], ['#8a5a2b', 'Tea']];
    let i = '';
    jars.forEach(([col], n) => {
      const x = 14 + n * 55;
      i += R(x, -64, 44, 64, 'rx="7" fill="#dfeae6" opacity=".55"') + R(x + 3, -40, 38, 38, 'rx="5" ' + fill(col)) +
        R(x - 2, -72, 48, 12, 'rx="3" fill="#5b3a1f"');
      if (c.lod) i += R(x + 6, -34, 32, 18, 'fill="#f4ecd8" opacity=".9"');
    });
    i += R(-12, 0, 304, 15, fill('#6b4527')) + Pa('M20 15 L20 40 L44 15 M260 15 L260 40 L236 15', 'fill="none" stroke="#4a2f1b" stroke-width="6"');
    return bb(-7.4, 6.1, 9, i);
  }

  function windowBW(c) {
    let i = R(-24, -24, 348, 468, fill('#4a2f1c'));
    i += '<g clip-path="url(#cp-win)">' + windowMini(c) + '</g>';
    i += R(143, 0, 14, 420, fill('#4a2f1c')) + R(0, 134, 300, 12, fill('#4a2f1c')) + R(0, 274, 300, 12, fill('#4a2f1c'));
    i += R(-40, 420, 380, 26, fill('#6b4a2e'));
    i += Pa('M-78 -52 L-10 -52 Q-26 120 -8 260 Q-30 380 -44 476 L-78 476 Z', fill('#7c2626')) +
      Pa('M378 -52 L310 -52 Q326 120 308 260 Q330 380 344 476 L378 476 Z', fill('#7c2626'));
    if (c.lod > 1) i += Pa('M-52 -40 Q-40 200 -60 470 M352 -40 Q340 200 360 470', 'fill="none" stroke="#5a1a1a" stroke-width="5"');
    i += R(-90, -70, 480, 34, 'rx="5" ' + fill('#5c1f1f'));
    return bb(-3.8, 7.8, 9, i);
  }

  function slats(c) {
    let i = R(0, 0, 300, 420, fill('#1f170f'));
    if (c.lod) for (let y = 14; y < 420; y += 28) i += R(0, y, 300, 3, 'fill="#ffe7b0" opacity=".38"');
    return i;
  }

  function windowMini(c) {
    const s = c.s;
    if (!s.shutters) return slats(c);
    let i = '';
    switch (s.orientation) {
      case 0:
        i += R(0, 0, 300, 420, fill(C.wall1));
        for (let x = -20; x < 300; x += 130) i += R(x, 0, 65, 420, fill(C.wall2));
        i += Ci(175, 130, 170, fill('#4a2f1c')) + Ci(175, 130, 152, fill('#efe3c5'));
        if (c.lod) i += Pa('M175 130 L60 130 M175 130 L230 200', 'stroke="#2b2118" stroke-width="10" stroke-linecap="round"');
        break;
      case 1:
        i += R(0, 0, 300, 420, fill('#2b1c12')) + R(40, 150, 260, 270, fill(C.stone)) + Pa('M90 420 L90 300 Q170 220 250 300 L250 420 Z', fill(C.soot));
        if (!s.fireOut) i += Ci(170, 400, 200, 'fill="url(#g-fireglow)"') + Pa('M120 420 Q140 340 170 300 Q200 350 220 420 Z', 'fill="url(#g-flame)"');
        if (s.cat === 'basket') i += El(30, 380, 70, 40, fill(C.cat));
        break;
      case 2:
        i += R(0, 0, 300, 420, 'fill="url(#g-night)"');
        if (c.lod) i += Ci(60, 300, 10, fill('#ffe39a')) + Ci(240, 270, 8, fill('#ffe39a')) + Ci(60, 300, 40, 'fill="url(#g-warm)" opacity=".5"');
        i += R(0, 0, 300, 70, 'fill="#e3b650" opacity=".55"') + R(200, 0, 30, 420, fill('#1d2a25'));
        break;
      default:
        i += R(0, 0, 300, 420, fill(C.wall1));
        i += R(s.wardrobeSlid ? -60 : 30, 30, 240, 420, fill(C.ward));
        if (s.wardrobeOpen) i += R(s.wardrobeSlid ? -40 : 50, 60, 200, 360, fill('#1a0f0a'));
        break;
    }
    i += Pa('M40 0 L120 0 L20 420 L-60 420 Z', 'fill="#fff" opacity=".07"');
    if (an(c, 'shutters', 900) != null) i += '<g' + aAttr(c, 'shutters', 900, 'a-fadeout') + '>' + slats(c) + '</g>';
    return i;
  }

  // A clock face. mode: 'room' and 'close' show the engravings as specks, 'giant' shows them clearly.
  function clockFace(cx, cy, r, mode, lod) {
    const k = lod == null ? 2 : lod;
    let o = Ci(cx, cy, r * 1.12, fill('#4a2f1c')) + Ci(cx, cy, r * 1.05, 'fill="url(#g-brass)"') + Ci(cx, cy, r, fill('#f2e7c9'));
    if (k > 1 || mode !== 'room') {
      let d = '';
      for (let i = 0; i < 60; i++) {
        const a = (i / 60) * Math.PI * 2, r0 = i % 5 ? r * 0.9 : r * 0.86;
        d += 'M' + n1(cx + Math.sin(a) * r0) + ' ' + n1(cy - Math.cos(a) * r0) + 'L' + n1(cx + Math.sin(a) * r * 0.97) + ' ' + n1(cy - Math.cos(a) * r * 0.97);
      }
      o += Pa(d, 'stroke="#2b2118" stroke-width="' + n1(r * 0.012) + '"');
    }
    if (k) {
      E.ROMAN.forEach((rn, i) => {
        const a = ((i + 1) / 12) * Math.PI * 2;
        o += T(cx + Math.sin(a) * r * 0.69, cy - Math.cos(a) * r * 0.69 + r * 0.07, rn, 'class="t-sign" text-anchor="middle" font-size="' + n1(r * 0.19) + '" fill="#2b2118"');
      });
    }
    const marks = [[4, 'thimble'], [9, 'needle'], [2, 'spool'], [7, 'scissors']];
    marks.forEach(([h, name]) => {
      const a = (h / 12) * Math.PI * 2, ex = cx + Math.sin(a) * r * 0.895, ey = cy - Math.cos(a) * r * 0.895;
      if (mode === 'giant') {
        o += Ci(ex, ey, r * 0.075, 'fill="#f6ecd0" stroke="#9a7a3a" stroke-width="' + n1(r * 0.007) + '"') +
          G(sym(name, '#5a4214', 9), 'transform="translate(' + n1(ex) + ' ' + n1(ey) + ') scale(' + (r * 0.00115).toFixed(4) + ')"');
      } else if (k) {
        o += Ci(ex, ey, r * 0.05, 'fill="#f6ecd0" stroke="#b49a68" stroke-width="' + n1(Math.max(0.3, r * 0.004)) + '"');
        if (mode === 'close') {
          const u = r * 0.012;
          o += Pa('M' + n1(ex - 2 * u) + ' ' + n1(ey - u) + 'l' + n1(1.5 * u) + ' ' + n1(2 * u) + 'm' + n1(0.6 * u) + ' ' + n1(-2.2 * u) + 'l' + n1(0.4 * u) + ' ' + n1(2.4 * u) + 'm' + n1(0.8 * u) + ' ' + n1(-1.6 * u) + 'l' + n1(1.2 * u) + ' ' + n1(0.4 * u), 'stroke="#7d6a48" stroke-width="' + n1(u * 0.45) + '" fill="none" stroke-linecap="round"');
        }
      }
    });
    const hand = (deg, len, wid) => Pa('M0 ' + n1(r * 0.08) + ' L' + n1(-wid) + ' 0 L0 ' + n1(-len) + ' L' + n1(wid) + ' 0 Z', 'fill="#1e1712" transform="translate(' + n1(cx) + ' ' + n1(cy) + ') rotate(' + deg + ')"');
    o += hand(112.5, r * 0.48, r * 0.05) + hand(270, r * 0.74, r * 0.035) + Ci(cx, cy, r * 0.05, 'fill="url(#g-brass)"');
    return o;
  }

  function doorBW(c) {
    let i = R(-22, -24, 304, 650, fill('#5a3a22'));
    i += R(0, 0, 260, 620, fill('#7a4f2d'));
    if (c.lod) {
      for (const [x, y, h] of [[26, 26, 222], [142, 26, 222], [26, 302, 290], [142, 302, 290]]) {
        i += R(x, y, 92, h, 'fill="#6a4226" stroke="#8f6439" stroke-width="3"');
      }
    }
    i += Ci(222, 340, 13, 'fill="url(#g-brass)"') + R(219, 360, 6, 14, fill('#1a120c'));
    i += R(85, 262, 90, 20, 'rx="3" fill="url(#g-brass)"') + R(93, 269, 74, 6, fill('#1a120c'));
    i += R(-26, 620, 312, 10, fill('#3d2716'));
    let b = Pa('M0 0 l-8 6 l16 6 l-16 6 l16 6 l-16 6 l8 6', 'fill="none" stroke="#b9934a" stroke-width="3"') +
      Pa('M-15 64 Q-15 40 0 38 Q15 40 15 64 Z', 'fill="url(#g-brass)"') + Ci(0, 66, 4, fill('#8a6526'));
    return bb(4.4, 6.2, 9, i) + bb(5.7, 7.15, 9, b);
  }

  function samplerBW(c) {
    let i = R(0, 0, 180, 240, fill('#3e2616')) + R(14, 14, 152, 212, fill('#efe5cf'));
    if (c.lod) i += R(24, 24, 132, 192, 'fill="none" stroke="#a83a34" stroke-width="3" stroke-dasharray="4 3"');
    if (c.lod > 1) {
      ['WHAT IS DONE', 'TO THE', 'LIKENESS', 'IS DONE TO', 'THE THING'].forEach((l, n) => {
        i += T(90, 56 + n * 24, l, 'class="t-sign" text-anchor="middle" font-size="16" fill="#9c2f2f"');
      });
    } else if (c.lod) {
      for (let n = 0; n < 5; n++) i += R(40, 46 + n * 24, 100, 6, 'fill="#9c2f2f" opacity=".7"');
    }
    i += Pa('M70 196 L90 178 L110 196 Z', fill('#3d6b4f')) + R(76, 196, 28, 18, fill('#9c2f2f'));
    return bb(2.1, 6.4, 9, i);
  }

  // ----------------------------------------------------------- left wall
  function leftWall(c) {
    return porthole(c) + (c.s.wardrobeSlid ? gapThings(c) : '') + wardrobe(c);
  }

  function porthole(c) {
    const X = -8, zc = 1.0, yc = 7.9, s = c.s;
    let o = sideEll(X, zc, yc, 0.68, 0.68, 'fill="url(#g-brass)"') + sideEll(X, zc, yc, 0.55, 0.55, fill('#6e5124'));
    if (!s.porthole) {
      o += sideEll(X, zc, yc, 0.49, 0.49, fill('#1b2424')) + sideEll(X, zc - 0.12, yc + 0.14, 0.16, 0.22, 'fill="#fff" opacity=".1"');
    } else {
      o += sideEll(X, zc, yc, 0.49, 0.49, fill('#c9a46c')) + sideEll(X, zc + 0.1, yc - 0.1, 0.3, 0.22, 'fill="#8a6a40" opacity=".6"');
      o += '<g' + aAttr(c, 'porthole', 700, 'a-fadein') + '>' + bb(-7.5, yc, zc + 0.55, Ci(0, 0, 50, 'fill="url(#g-brass)"') + Ci(0, 0, 40, 'fill="#2a3434" opacity=".85"') + El(-12, -12, 10, 16, 'fill="#fff" opacity=".18"')) + '</g>';
    }
    if (c.lod > 1) {
      for (let n = 0; n < 8; n++) {
        const t = (n / 8) * Math.PI * 2;
        o += sideEll(X, zc + Math.cos(t) * 0.62, yc + Math.sin(t) * 0.62, 0.03, 0.03, fill('#7a5a20'), 8);
      }
    }
    return o;
  }

  function gapThings(c) {
    let o = flatEll(0.005, -7.2, 2.1, 0.55, 0.4, 'fill="#c9b9a0" opacity=".28"') + flatEll(0.005, -6.95, 3.7, 0.45, 0.3, 'fill="#c9b9a0" opacity=".22"');
    o += side(-8, [[2.05, 0], [2.7, 0], [2.7, 0.18], [2.6, 0.3], [2.375, 0.36], [2.15, 0.3], [2.05, 0.18]], fill('#0e0906'));
    o += flatEll(0.006, -6.9, 2.6, 0.06, 0.05, fill('#d8cbb0'));
    if (c.s.magnetOnFloor) o += bb(-7.15, 0, 3.0, magnetShape(true));
    return o;
  }

  function magnetShape(pins) {
    let o = Pa('M-26 0 L-26 -26 Q-26 -54 0 -54 Q26 -54 26 -26 L26 0 L12 0 L12 -26 Q12 -40 0 -40 Q-12 -40 -12 -26 L-12 0 Z', fill('#c8322c')) +
      R(-26, -6, 14, 8, fill('#d9dde2')) + R(12, -6, 14, 8, fill('#d9dde2'));
    if (pins) o += Pa('M-22 4 L-34 14 M-16 4 L-14 18 M18 4 L30 16 M22 4 L22 18 M-4 -54 L-10 -66 M6 -54 L12 -64', 'stroke="#cfd4da" stroke-width="2.4"');
    return o;
  }

  function wardrobe(c) {
    const s = c.s;
    const z0 = s.wardrobeSlid ? 4.4 : 1.4, z1 = z0 + 3, X0 = -8, X1 = -6.5, H = 6.6;
    let o = flatEll(0.004, -7.1, z0 + 1.5, 1.1, 1.8, 'fill="#000" opacity=".28"');
    o += side(X1, [[z0, 0.15], [z1, 0.15], [z1, H], [z0, H]], fill(C.ward));
    if (!s.wardrobeOpen) {
      o += side(X1, [[z0 + 0.15, 0.4], [z1 - 0.15, 0.4], [z1 - 0.15, H - 0.3], [z0 + 0.15, H - 0.3]], fill(C.wardPanel));
      if (c.lod) {
        o += side(X1, [[z0 + 0.5, 3.7], [z1 - 0.4, 3.7], [z1 - 0.4, 5.9], [z0 + 0.5, 5.9]], fill(C.ward));
        o += side(X1, [[z0 + 0.5, 0.75], [z1 - 0.4, 0.75], [z1 - 0.4, 3.2], [z0 + 0.5, 3.2]], fill(C.ward));
        for (let n = 0; n < 4; n++) o += sideEll(X1, z0 + 0.3, 3.85 - n * 0.24, 0.085, 0.085, 'fill="url(#g-brass)"', 12);
        o += side(X1, [[z0 + 0.26, 2.3], [z0 + 0.34, 2.3], [z0 + 0.34, 2.9], [z0 + 0.26, 2.9]], 'fill="url(#g-brass)"');
      }
    } else {
      o += side(X1, [[z0 + 0.15, 0.4], [z1 - 0.15, 0.4], [z1 - 0.15, H - 0.3], [z0 + 0.15, H - 0.3]], fill('#1a0f0a'));
      o += side(X1, [[z0 + 0.25, 5.85], [z1 - 0.25, 5.85], [z1 - 0.25, 5.95], [z0 + 0.25, 5.95]], fill('#8a6a3a'));
      o += side(X1, [[z0 + 0.9, 5.85], [z0 + 2.1, 5.85], [z0 + 2.4, 2.4], [z0 + 0.6, 2.4]], fill('#7a3a2c'));
      o += side(X1, [[z0 + 1.5, 5.85], [z0 + 1.5, 4.6]], 'stroke="#4a2018" stroke-width="2" fill="none"');
      if (s.keyInCoat) o += sideEll(X1, z0 + 1.85, 3.6, 0.1, 0.1, 'fill="none" stroke="#c9ccd1" stroke-width="2.5"', 14);
    }
    o += q3([[X0, 0.15, z0], [X1, 0.15, z0], [X1, H, z0], [X0, H, z0]], fill(C.wardSide));
    if (c.lod) o += q3([[X0 + 0.25, 0.6, z0], [X1 - 0.2, 0.6, z0], [X1 - 0.2, H - 0.4, z0], [X0 + 0.25, H - 0.4, z0]], fill(C.ward));
    o += q3([[X0, H, z0 - 0.1], [X1 + 0.12, H, z0 - 0.1], [X1 + 0.12, H, z1 + 0.1], [X0, H, z1 + 0.1]], fill(C.wardDark));
    o += side(X1 + 0.12, [[z0 - 0.1, H], [z1 + 0.1, H], [z1 + 0.1, H + 0.3], [z0 - 0.1, H + 0.3]], fill(C.ward));
    o += q3([[X0, H, z0 - 0.1], [X1 + 0.12, H, z0 - 0.1], [X1 + 0.12, H + 0.3, z0 - 0.1], [X0, H + 0.3, z0 - 0.1]], fill(C.wardSide));
    o += q3([[X0 + 0.05, 0, z0], [X0 + 0.3, 0, z0], [X0 + 0.3, 0.15, z0], [X0 + 0.05, 0.15, z0]], fill(C.wardDark));
    o += q3([[X1 - 0.3, 0, z0], [X1 - 0.05, 0, z0], [X1 - 0.05, 0.15, z0], [X1 - 0.3, 0.15, z0]], fill(C.wardDark));
    if (s.wardrobeOpen) {
      const door = q3([[X1, 0.4, z1], [X1 + 2.6, 0.4, z1], [X1 + 2.6, H - 0.3, z1], [X1, H - 0.3, z1]], fill(C.wardPanel)) +
        q3([[X1 + 0.3, 0.9, z1], [X1 + 2.3, 0.9, z1], [X1 + 2.3, H - 0.8, z1], [X1 + 0.3, H - 0.8, z1]], fill('#3a2416')) +
        q3([[X1 + 0.4, 1.0, z1], [X1 + 2.2, 1.0, z1], [X1 + 2.2, H - 0.9, z1], [X1 + 0.4, H - 0.9, z1]], 'fill="url(#g-mirror)"') +
        q3([[X1 + 0.4, 3.9, z1], [X1 + 1.5, H - 0.9, z1], [X1 + 1.1, H - 0.9, z1], [X1 + 0.4, 4.6, z1]], 'fill="#fff" opacity=".28"') +
        q3([[X1 + 0.4, 2.6, z1], [X1 + 1.9, H - 0.9, z1], [X1 + 1.8, H - 0.9, z1], [X1 + 0.4, 2.85, z1]], 'fill="#fff" opacity=".18"');
      o += '<g' + aAttr(c, 'wopen', 900, 'a-fadein') + '>' + door + '</g>';
    }
    return '<g' + aAttr(c, 'slide', 1600, 'a-slide') + '>' + o + '</g>';
  }

  // ---------------------------------------------------------- right wall
  function rightWall(c) {
    const s = c.s, X = 7.2, z0 = 5.2, z1 = 8.0;
    let o = side(X, [[z0, 0], [z1, 0], [z1, 10], [z0, 10]], fill(C.wall1));
    if (c.lod) for (let z = z0; z < z1 - 0.01; z += 1) o += side(X, [[z, 4.45], [Math.min(z + 0.5, z1), 4.45], [Math.min(z + 0.5, z1), 9.5], [z, 9.5]], fill(C.wall2));
    o += side(X, [[z0, 9.5], [z1, 9.5], [z1, 10], [z0, 10]], fill(C.crown));
    o += side(X, [[z0, 0], [z1, 0], [z1, 4.2], [z0, 4.2]], fill(C.stone));
    o += side(X, [[5.85, 0], [7.35, 0], [7.35, 2.2], [7.2, 2.5], [6.9, 2.68], [6.6, 2.72], [6.3, 2.68], [6.0, 2.5], [5.85, 2.2]], fill(C.soot));
    o += q3([[X, 0, z0], [8, 0, z0], [8, 10, z0], [X, 10, z0]], fill(C.wall1));
    o += q3([[X, 0, z0], [8, 0, z0], [8, 4.2, z0], [X, 4.2, z0]], fill(C.stoneSh));
    o += q3([[X, 0, z0], [8, 0, z0], [8, 10, z0], [X, 10, z0]], 'fill="#000" opacity=".15"');
    o += flat(0.01, [[6.3, 5.5], [X, 5.5], [X, 7.7], [6.3, 7.7]], fill('#8f8578'));
    // the fire, or what is left of it
    if (!s.fireOut) {
      o += bb(7.32, 0.08, 6.6, R(-60, -14, 120, 14, fill('#2a1a10')) + Pa('M-52 -10 L-40 -26 L40 -26 L52 -10', 'fill="none" stroke="#1a1410" stroke-width="5"') + flames(c));
    } else {
      o += flatEll(0.03, 7.45, 6.6, 0.42, 0.62, fill('#4a4644')) + flatEll(0.035, 7.4, 6.4, 0.2, 0.25, 'fill="#8fa2b0" opacity=".5"');
      o += bb(7.32, 0.08, 6.6, R(-60, -14, 120, 14, fill('#2a2622')) + Pa('M-52 -10 L-40 -26 L40 -26 L52 -10', 'fill="none" stroke="#1a1410" stroke-width="5"'));
      if (s.grate === 'ironKey') o += bb(7.3, 0.3, 6.5, keyShape(0.7));
      if (c.lod) o += bb(7.32, 0.5, 6.6, G(El(0, 0, 16, 10, 'fill="#e8e4dc" opacity=".35"') + El(14, -30, 12, 8, 'fill="#e8e4dc" opacity=".25"'), 'class="wisp"'));
      if (an(c, 'flood', 1800) != null) {
        o += bb(7.32, 2.72, 6.6, '<g' + aAttr(c, 'flood', 1800, 'a-flood') + '>' + R(-40, 0, 80, 272, 'fill="url(#g-water)"') + El(0, 272, 70, 14, 'fill="#d9c7a4" opacity=".8"') + '</g>');
      }
    }
    // mantel
    o += q3([[6.9, 4.45, 5.0], [8, 4.45, 5.0], [8, 4.45, 8.2], [6.9, 4.45, 8.2]], fill('#e6dcc4'));
    o += side(6.9, [[5.0, 4.2], [8.2, 4.2], [8.2, 4.45], [5.0, 4.45]], fill('#cbbd9e'));
    o += q3([[6.9, 4.2, 5.0], [8, 4.2, 5.0], [8, 4.45, 5.0], [6.9, 4.45, 5.0]], fill('#b9aa88'));
    if (c.lod) {
      const stick = R(-6, -40, 12, 40, 'fill="url(#g-brass)"') + El(0, 0, 16, 5, 'fill="url(#g-brass)"') + R(-4, -70, 8, 30, fill('#f2ead8')) + El(0, -76, 4, 8, fill('#ffd27a'));
      o += bb(7.5, 4.45, 5.7, stick) + bb(7.5, 4.45, 7.6, stick);
    }
    // silhouette portrait
    o += sideEll(X, 6.6, 6.8, 0.78, 0.98, fill('#2a1a10')) + sideEll(X, 6.6, 6.8, 0.64, 0.84, fill('#e9dfc6'));
    if (c.lod) {
      const prof = [[0.12, 0.62], [-0.02, 0.56], [-0.12, 0.46], [-0.15, 0.32], [-0.3, 0.18], [-0.15, 0.13], [-0.18, 0.03], [-0.12, -0.03], [-0.17, -0.12], [-0.05, -0.22], [-0.05, -0.42], [0.36, -0.56], [0.26, -0.2], [0.28, 0.12], [0.46, 0.24], [0.44, 0.5], [0.28, 0.62]];
      o += side(X, prof.map(([dz, dy]) => [6.6 + dz, 6.75 + dy]), fill('#1a1410'));
    }
    return o;
  }

  function flames(c) {
    const fl = Pa('M-40 0 Q-46 -40 -18 -66 Q-22 -38 -6 -30 Q-4 -76 22 -100 Q16 -56 30 -44 Q40 -60 36 -76 Q58 -40 40 0 Z', 'fill="url(#g-flame)"');
    const inner = Pa('M-18 0 Q-20 -24 -4 -40 Q-2 -22 10 -18 Q14 -34 12 -46 Q30 -22 20 0 Z', 'fill="#fff4c2" opacity=".85"');
    return G(fl, 'class="flk"') + G(inner, 'class="flk2"');
  }

  function keyShape(scale) {
    const s = scale || 1;
    return G(Ci(-30, 0, 14, 'fill="none" stroke="#4d535a" stroke-width="7"') + R(-17, -4, 54, 8, fill('#4d535a')) + R(25, 2, 6, 12, fill('#4d535a')) + R(33, 2, 5, 9, fill('#4d535a')), 'transform="scale(' + s + ')"');
  }

  // ---------------------------------------------------------- floor items
  function floorThings(c) {
    const s = c.s;
    let o = rug(c);
    if (s.shutters) {
      o += '<g' + aAttr(c, 'light', 1200, 'a-fadein') + '>' + flat(0.01, [[-3.9, 8.95], [-0.7, 8.95], [-0.2, 5.3], [-4.8, 5.3]], 'fill="url(#g-shaft' + s.orientation + ')" opacity=".7"') + '</g>';
    }
    o += doormat(c) + bench(c) + basket(c) + toychest(c);
    return o;
  }

  function rug(c) {
    let o = flat(0, [[-5.2, 1.6], [5.2, 1.6], [5.2, 7.4], [-5.2, 7.4]], fill(C.rugGold));
    o += flat(0, [[-4.95, 1.85], [4.95, 1.85], [4.95, 7.15], [-4.95, 7.15]], fill(C.rug));
    if (c.lod) o += flatEll(0.001, 0, 4.5, 3.2, 1.9, fill(C.rugNavy)) + flatEll(0.002, 0, 4.5, 2.9, 1.65, 'fill="none" stroke="' + C.rugGold + '" stroke-width="2"');
    if (c.lod > 1) {
      for (let x = -4.4; x <= 4.5; x += 1.1) for (const z of [2.2, 6.8]) o += flatEll(0.002, x, z, 0.14, 0.1, fill(C.rugGold), 10);
    }
    return o;
  }

  function doormat(c) {
    const s = c.s;
    let o = flat(0.005, [[4.45, 7.85], [6.95, 7.85], [6.95, 8.9], [4.45, 8.9]], fill('#8b6b3d'));
    if (c.lod) o += flat(0.006, [[4.6, 7.95], [6.8, 7.95], [6.8, 8.8], [4.6, 8.8]], 'fill="none" stroke="#5e4523" stroke-width="2"');
    let items = '';
    if (s.doormat.includes('book')) {
      items += q3([[4.75, 0.14, 8.1], [5.75, 0.14, 8.1], [5.75, 0.14, 8.7], [4.75, 0.14, 8.7]], fill('#8e2a26')) +
        q3([[4.75, 0, 8.1], [5.75, 0, 8.1], [5.75, 0.14, 8.1], [4.75, 0.14, 8.1]], fill('#efe4c8')) +
        flat(0.145, [[4.95, 8.25], [5.55, 8.25], [5.55, 8.3], [4.95, 8.3]], fill(C.gold));
    }
    if (s.doormat.includes('ironKey')) items += bb(4.75, 0.06, 8.3, keyShape(0.8));
    if (items) o += '<g' + aAttr(c, 'drop', 700, 'a-drop') + '>' + items + '</g>';
    if (s.cat === 'doormat') {
      o += bb(5.95, 0, 8.4, '<g' + aAttr(c, 'catleap', 1300, 'a-catleap') + '>' + catLying(c) + '</g>');
    }
    return o;
  }

  function bench(c) {
    const s = c.s, x0 = -3.2, x1 = 3.2, z0 = 3.1, z1 = 6.0, top = 3.0;
    const legF = { front: C.benchFront, side: C.benchDark, top: C.bench };
    let o = flatEll(0.004, 0, 4.55, 3.6, 1.7, 'fill="#000" opacity=".25"');
    o += box(x0 + 0.1, x0 + 0.36, 0, top - 0.24, z1 - 0.36, z1 - 0.1, legF) + box(x1 - 0.36, x1 - 0.1, 0, top - 0.24, z1 - 0.36, z1 - 0.1, legF);
    o += box(x0 + 0.2, x1 - 0.2, 0.55, 0.7, z0 + 0.3, z1 - 0.3, { front: C.benchFront, top: C.benchDark, side: C.benchDark });
    o += box(x0 + 0.1, x0 + 0.36, 0, top - 0.24, z0 + 0.1, z0 + 0.36, legF) + box(x1 - 0.36, x1 - 0.1, 0, top - 0.24, z0 + 0.1, z0 + 0.36, legF);
    o += box(x0, x1, top - 0.24, top, z0, z1, { front: C.benchFront, top: C.bench, side: C.benchDark });
    if (c.lod > 1) {
      let d = '';
      for (const zz of [3.6, 4.4, 5.3]) d += 'M' + pt(P(x0 + 0.2, top, zz)) + 'L' + pt(P(x1 - 0.3, top, zz + 0.05));
      o += Pa(d, 'stroke="#8f5f33" stroke-width="1.2" opacity=".5"');
    }
    // jar of brushes, back left
    if (c.lod) {
      o += bb(-2.55, top, 5.3, R(-18, -44, 36, 44, 'rx="5" fill="#cfe0dc" opacity=".55"') + Pa('M-8 -44 L-14 -86 M0 -44 L2 -92 M8 -44 L16 -82', 'stroke="#7a4a2a" stroke-width="5" stroke-linecap="round"') + Ci(-14, -88, 4, fill('#2c6b56')) + Ci(2, -94, 4, fill('#e2893a')) + Ci(16, -84, 4, fill('#c8322c')));
    }
    // the model itself, on its turntable
    o += flatEll(top + 0.004, 0, 4.57, 1.2, 1.2, fill('#7a5a22')) + flatEll(top + 0.06, 0, 4.57, 1.2, 1.2, 'fill="url(#g-brass)"');
    o += model2D(c);
    if (s.escaped) o += bb(0.85, MY, 3.76, figure()) + bb(1.08, MY, 3.74, G(catSitting(), 'transform="scale(.32)"'));
    if (s.needleInCushion || c.lod) o += bb(2.6, top, 4.6, pincushion(s.needleInCushion));
    o += bb(1.9, top, 3.65, teacup());
    if (s.noteOnBench) {
      o += flat(top + 0.005, [[-2.75, 3.62], [-1.85, 3.5], [-1.78, 4.05], [-2.68, 4.17]], fill(C.paper));
      if (c.lod > 1) for (let n = 0; n < 4; n++) o += flat(top + 0.006, [[-2.6, 3.7 + n * 0.1], [-2.0, 3.62 + n * 0.1], [-2.0, 3.64 + n * 0.1], [-2.6, 3.72 + n * 0.1]], fill('#6a4b8a'));
    }
    return o;
  }

  function box(x0, x1, y0, y1, z0, z1, f) {
    let o = '';
    if (y1 < EYE && f.top) o += q3([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], fill(f.top));
    if (y0 > EYE && f.bottom) o += q3([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], fill(f.bottom));
    if (x0 > 0 && f.side) o += q3([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], fill(f.side));
    if (x1 < 0 && f.side) o += q3([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], fill(f.side));
    return o + q3([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], fill(f.front));
  }

  function pincushion(needle) {
    let o = El(0, -16, 28, 18, fill('#c8322c')) + Pa('M-26 -16 Q0 -8 26 -16 M-14 -32 Q-4 -16 -6 -2 M14 -32 Q4 -16 6 -2', 'fill="none" stroke="#8f201c" stroke-width="2"') + Pa('M-6 -34 L0 -40 L6 -34', fill('#3d7a4a'));
    o += Pa('M-16 -28 L-24 -44 M10 -30 L14 -48 M20 -22 L32 -34', 'stroke="#cfd4da" stroke-width="2"') + Ci(-24, -45, 3, fill('#f2d34b')) + Ci(14, -49, 3, fill('#5b8bd6')) + Ci(32, -35, 3, fill('#f2f2f2'));
    if (needle) o += Pa('M-4 -26 L-20 -92', 'stroke="#dfe3e8" stroke-width="2.6" stroke-linecap="round"') + El(-20, -94, 1.8, 4, 'fill="none" stroke="#dfe3e8" stroke-width="1.4"');
    return o;
  }

  function teacup() {
    return El(0, -3, 34, 8, fill('#f3efe6')) + El(0, -5, 26, 5, fill('#d9d2c4')) +
      Pa('M-20 -30 Q-20 -6 0 -6 Q20 -6 20 -30 Z', fill('#f7f3ea')) + El(0, -30, 20, 5, fill('#7a4a22')) +
      El(0, -30, 20, 5, 'fill="none" stroke="#d8b45a" stroke-width="2"') + Pa('M20 -26 Q32 -24 20 -14', 'fill="none" stroke="#f7f3ea" stroke-width="4"');
  }

  function basket(c) {
    const s = c.s;
    let i = El(0, -2, 76, 18, 'fill="#000" opacity=".3"');
    i += Pa('M-64 -50 L-54 -4 Q0 8 54 -4 L64 -50 Z', fill('#b88a4a'));
    if (c.lod > 1) {
      let d = '';
      for (let y = -42; y < -4; y += 8) d += 'M-62 ' + y + ' Q0 ' + (y + 10) + ' 62 ' + y;
      i += Pa(d, 'fill="none" stroke="#8a6230" stroke-width="2.4"');
    }
    i += El(0, -50, 64, 16, fill('#9a6f38')) + El(0, -50, 56, 12, fill('#5e4220'));
    if (s.cat === 'basket') {
      i += G(G(catSleeping(), 'class="breathe"'), 'transform="translate(0 -46)"');
    } else {
      if (s.threadInBasket) i += R(-30, -70, 24, 26, 'rx="3" fill="#c8322c"') + R(-34, -72, 32, 6, fill('#d8b45a')) + R(-34, -48, 32, 6, fill('#d8b45a'));
      if (s.thimbleInBasket) i += Pa('M8 -48 L8 -64 Q8 -76 20 -76 Q32 -76 32 -64 L32 -48 Z', fill('#d4d8dd')) + Ci(17, -66, 1.6, fill('#8d939a')) + Ci(23, -60, 1.6, fill('#8d939a'));
      if (!s.threadInBasket && !s.thimbleInBasket) i += Ci(-20, -54, 6, fill('#5b8bd6')) + Ci(10, -52, 5, fill('#f2d34b'));
    }
    return bb(5.6, 0, 4.4, i);
  }

  function catSleeping() {
    return El(4, -26, 64, 34, fill(C.cat)) +
      Pa('M-30 -50 Q-10 -60 14 -56 M10 -58 Q30 -52 44 -40 M-40 -24 Q-30 -30 -18 -26', 'fill="none" stroke="' + C.catDark + '" stroke-width="5" stroke-linecap="round"') +
      Pa('M60 -10 Q74 10 30 8 Q-20 8 -52 0', 'fill="none" stroke="' + C.cat + '" stroke-width="16" stroke-linecap="round"') +
      Pa('M44 6 L52 6', 'stroke="' + C.catDark + '" stroke-width="16" stroke-linecap="round" opacity=".5"') +
      Ci(-44, -34, 25, fill(C.cat)) + Pa('M-64 -46 L-62 -72 L-46 -56 Z M-36 -58 L-24 -76 L-20 -50 Z', fill(C.cat)) +
      Pa('M-60 -50 L-59 -64 L-50 -55 Z', fill('#f2b28a')) + El(-50, -22, 12, 8, fill(C.catLight)) +
      Pa('M-58 -34 Q-53 -30 -48 -34 M-40 -36 Q-35 -32 -30 -36', 'fill="none" stroke="#3a2010" stroke-width="2.4" stroke-linecap="round"') + Ci(-46, -26, 2.4, fill('#c0605a'));
  }

  function catLying(c) {
    let o = El(-4, -28, 58, 28, fill(C.cat)) + Pa('M-50 -12 Q-80 -10 -74 -40', 'fill="none" stroke="' + C.cat + '" stroke-width="13" stroke-linecap="round"') +
      Pa('M-30 -48 Q-20 -54 -6 -50 M0 -52 Q14 -50 22 -44', 'fill="none" stroke="' + C.catDark + '" stroke-width="5" stroke-linecap="round"') +
      El(30, -6, 18, 7, fill(C.catLight)) + El(48, -6, 16, 7, fill(C.catLight)) +
      Ci(44, -48, 24, fill(C.cat)) + Pa('M26 -60 L24 -86 L42 -68 Z M52 -70 L66 -88 L68 -60 Z', fill(C.cat)) + Pa('M29 -64 L28 -78 L37 -68 Z', fill('#f2b28a')) +
      El(52, -38, 11, 8, fill(C.catLight)) + Ci(36, -50, 3.4, fill('#5fa35a')) + Ci(54, -50, 3.4, fill('#5fa35a')) + Ci(36, -50, 1.4, fill('#111')) + Ci(54, -50, 1.4, fill('#111')) + Ci(46, -40, 2.4, fill('#c0605a'));
    if (c.lod > 1) o += Pa('M60 -40 L80 -44 M60 -37 L80 -36 M32 -40 L14 -44 M32 -37 L14 -36', 'stroke="#fff" stroke-width="1" opacity=".7"');
    return o;
  }

  function catSitting() {
    return Pa('M-30 0 Q-36 -60 -10 -80 L10 -80 Q36 -60 30 0 Z', fill(C.cat)) + Ci(0, -96, 24, fill(C.cat)) +
      Pa('M-20 -106 L-22 -132 L-4 -114 Z M20 -106 L22 -132 L4 -114 Z', fill(C.cat)) + Pa('M30 -4 Q60 -10 50 -40', 'fill="none" stroke="' + C.cat + '" stroke-width="10" stroke-linecap="round"') +
      Ci(-8, -98, 3, fill('#2c4a22')) + Ci(8, -98, 3, fill('#2c4a22')) + El(0, -86, 9, 6, fill(C.catLight));
  }

  // The apprentice, after escaping, waving from outside the model's door.
  function figure() {
    return El(0, -1, 18, 4, 'fill="#000" opacity=".3"') + Pa('M-12 -6 L-15 -40 Q-14 -52 0 -54 Q14 -52 15 -40 L12 -6 Z', fill('#4a6b8a')) +
      R(-8, -8, 5, 8, fill('#2b2118')) + R(3, -8, 5, 8, fill('#2b2118')) + Ci(0, -63, 9, fill('#f0c9a0')) +
      Pa('M-9.4 -62 Q-11 -73 0 -74 Q11 -73 9.4 -62 Q8 -68 0 -68.5 Q-8 -68 -9.4 -62 Z', fill('#3a2416')) +
      Ci(-3.2, -63, 1.15, fill('#2b2118')) + Ci(3.2, -63, 1.15, fill('#2b2118')) + Pa('M-3 -59 Q0 -56.6 3 -59', 'fill="none" stroke="#8a4a3a" stroke-width="1.1" stroke-linecap="round"') +
      Pa('M-9 -52.5 Q0 -47 9 -52.5', 'fill="none" stroke="#c8322c" stroke-width="3" stroke-linecap="round"') +
      Pa('M12 -48 L24 -70', 'stroke="#4a6b8a" stroke-width="5" stroke-linecap="round"') + Ci(25, -72, 3.4, fill('#f0c9a0')) +
      Pa('M-12 -48 L-18 -28', 'stroke="#4a6b8a" stroke-width="5" stroke-linecap="round"');
  }

  function toychest(c) {
    const x0 = -4.8, x1 = -2.4, z0 = 0.8, z1 = 2.0, h = 1.4;
    let o = flatEll(0.004, -3.6, 1.45, 1.5, 0.8, 'fill="#000" opacity=".3"');
    o += box(x0, x1, 0, h, z0, z1, { front: C.chest, top: '#3a5f8f', side: C.chestDark });
    o += q3([[x0, 1.12, z0], [x1, 1.12, z0], [x1, 1.18, z0], [x0, 1.18, z0]], fill('#1a2e4a'));
    o += side(x1, [[z0, 1.12], [z1, 1.12], [z1, 1.18], [z0, 1.18]], fill('#1a2e4a'));
    for (const xx of [x0, x1 - 0.18]) o += q3([[xx, 0, z0], [xx + 0.18, 0, z0], [xx + 0.18, h, z0], [xx, h, z0]], 'fill="url(#g-brass)"');
    o += bb(-3.6, 0.85, z0, R(-46, -12, 92, 26, 'rx="3" fill="url(#g-brass)"') + (c.lod > 1 ? T(0, 6, 'MINIATURES', 'class="t-sign" text-anchor="middle" font-size="12" fill="#3b2a14"') : ''));
    return o;
  }

  function lamp(c) {
    const a = P(0, 10, 4.4), b = P(0, 8.25, 4.4);
    return Pa('M' + pt(a) + 'L' + pt(b), 'stroke="#1a1310" stroke-width="2.5"') +
      bb(0, 8.25, 4.4, Pa('M-8 0 L8 0 L10 8 L-10 8 Z', 'fill="url(#g-brass)"') + Pa('M-58 52 Q-56 10 0 8 Q56 10 58 52 Z', 'fill="url(#g-brass)"') +
        El(0, 52, 58, 9, fill('#6b4e1c')) + El(0, 54, 30, 9, fill('#fff3c4')));
  }

  function lighting(c) {
    const s = c.s;
    const lp = P(0, 7.6, 4.4);
    let o = El(lp[0], lp[1], 720, 520, 'fill="url(#g-lamp)"');
    const pool = P(0, 3, 4.5);
    o += El(pool[0], pool[1], 330, 80, 'fill="url(#g-lamp)"');
    if (!s.fireOut) {
      const fp = P(7.2, 1.2, 6.6);
      o += G(Ci(fp[0], fp[1], 540, 'fill="url(#g-fireglow)"'), 'class="glow"');
    }
    if (s.shutters) {
      o += '<g' + aAttr(c, 'light', 1200, 'a-fadein') + '>' + poly([P(-3.8, 7.8, 9), P(-0.8, 7.8, 9), P(-0.2, 0, 5.3), P(-4.8, 0, 5.3)], 'fill="url(#g-shaft' + s.orientation + ')" opacity=".7"') + '</g>';
    }
    if (s.escaped) o += poly([[1312, 30], [1578, 30], [1700, 1000], [1150, 1000]], 'fill="url(#g-shaft2)" opacity=".5"');
    o += R(0, 0, 1600, 1000, 'fill="url(#g-vig)"');
    if (an(c, 'fog', 3500) != null) o += R(0, 0, 1600, 1000, 'fill="#f1ede4"' + aAttr(c, 'fog', 3500, 'a-steam').replace(' class=', ' class='));
    return o;
  }

  // ------------------------------------------------------ the glass front
  function fogWriting(col) {
    const st = 'class="t-hand" text-anchor="middle" fill="' + col + '" stroke="' + col + '" stroke-width="3" stroke-linejoin="round"';
    return G(
      T(550, 345, 'THE CHIMNEY', st + ' font-size="76"') + T(550, 430, 'WORKS BOTH WAYS', st + ' font-size="76"') + T(640, 492, '— PINS', st + ' font-size="54"') +
      Pa('M380 352 l0 34 M455 352 l0 22 M690 437 l0 30 M540 437 l0 18 M760 437 l0 40', 'stroke="' + col + '" stroke-width="5" stroke-linecap="round"'),
      'transform="translate(1100 0) scale(-1 1)"');
  }

  function glassFront(c) {
    const s = c.s;
    let o = poly([[180, 0], [420, 0], [130, 1000], [-110, 1000]], 'fill="url(#g-sheen)"') + poly([[560, 0], [640, 0], [350, 1000], [270, 1000]], 'fill="url(#g-sheen)"');
    // Steam fogs the glass when the fire is drowned; the night air through the open door clears it again.
    if (s.fireOut && (!s.escaped || an(c, 'door', 1500) != null)) {
      const fog = R(0, 0, 1290, 1000, 'fill="#f1ede4" opacity=".1"') + El(560, 410, 380, 190, 'fill="url(#g-fog)"');
      const life = s.escaped ? aAttr(c, 'door', 1500, 'a-fadeout') : aAttr(c, 'fog', 3500, 'a-fog');
      o += '<g' + life + '><g mask="url(#m-fog)">' + fog + '</g></g>';
    }
    if (c.lod) {
      o += '<text class="t-sign" font-size="92" fill="url(#g-gold)" stroke="#3a2a10" stroke-width="2.5" paint-order="stroke" letter-spacing="4"><textPath href="#arc-a" startOffset="50%" text-anchor="middle">H. THIMBLE</textPath></text>';
      o += T(640, 236, 'MINIATURIST', 'class="t-sign" text-anchor="middle" font-size="40" letter-spacing="10" fill="url(#g-gold)" stroke="#3a2a10" stroke-width="1.6" paint-order="stroke"');
      if (c.lod > 1) o += Pa('M470 254 Q640 276 810 254', 'fill="none" stroke="#d8b45a" stroke-width="3" opacity=".8"');
    }
    o += shopDoor(c);
    return o;
  }

  function shopDoor(c) {
    const s = c.s;
    const frame = '#17221d';
    let d = R(1312, 0, 288, 30, fill(frame)) + R(1578, 0, 22, 1000, fill(frame)) + R(1312, 925, 288, 75, fill(frame)) +
      R(1312, 30, 266, 895, 'fill="#bfe0da" opacity=".05"');
    if (c.lod) {
      d += Pa('M1445 30 L1405 206 M1445 30 L1485 206', 'stroke="#c9b48a" stroke-width="2"') + R(1365, 204, 160, 62, 'rx="6" fill="#efe4c8" stroke="#3a2a10" stroke-width="3"') +
        T(1445, 248, 'CLOSED', 'class="t-sign" text-anchor="middle" font-size="34" fill="#8e2a26"') + Ci(1445, 28, 5, 'fill="url(#g-brass)"');
      d += R(1320, 548, 64, 14, 'rx="7" fill="url(#g-brass)"') + Ci(1324, 555, 16, 'fill="url(#g-brass)"');
      if (c.lod > 1) d += R(1330, 940, 236, 44, 'fill="none" stroke="#d8b45a" stroke-width="2" opacity=".6"');
    }
    const swinging = an(c, 'door', 1500) != null;
    if (s.escaped) d = '<g ' + (swinging ? aAttr(c, 'door', 1500, 'a-door').trim() : 'transform="matrix(.1 0 0 1 1440 0)"') + '>' + d + '</g>';
    let o = d + R(1288, 0, 24, 1000, fill(frame));
    if (c.lod) o += R(1298, 0, 3, 1000, 'fill="#d8b45a" opacity=".5"');
    // the hasp and the padlock, outside the glass
    if (!s.padlockOpen) {
      o += R(1262, 586, 76, 26, 'rx="4" fill="url(#g-iron)"') + padlock();
    } else {
      o += R(1262, 586, 30, 26, 'rx="4" fill="url(#g-iron)"');
      if (an(c, 'padfall', 1100) != null) o += '<g' + aAttr(c, 'padfall', 1100, 'a-padfall') + '>' + padlock() + '</g>';
    }
    return o;
  }

  function padlock() {
    return Pa('M1282 646 L1282 628 Q1282 606 1300 606 Q1318 606 1318 628 L1318 646', 'fill="none" stroke="#70767d" stroke-width="9"') +
      R(1268, 640, 64, 58, 'rx="8" fill="url(#g-iron)" stroke="#1e2125" stroke-width="2"') + Ci(1300, 662, 6, fill('#14161a')) + R(1297, 664, 6, 16, fill('#14161a'));
  }

  // -------------------------------------------------------------- hotspots
  function hotspots(c) {
    const s = c.s;
    const hs = (id, shape) => shape.replace(/\/>$/, ' class="hs" data-h="' + id + '"/>');
    const rect = (x, y, w, h) => R(x, y, w, h);
    const hull = (ps) => poly(ps);
    let o = '';
    o += hs('rug', flat(0, [[-5.2, 1.6], [5.2, 1.6], [5.2, 7.4], [-5.2, 7.4]]));
    o += hs('letters', rect(300, 40, 680, 210));
    o += hs('lamp', rect(730, 240, 140, 80));
    o += hs('pegboard', poly([P(-7.4, 5.4, 9), P(-4.6, 5.4, 9), P(-4.6, 3.5, 9), P(-7.4, 3.5, 9)]));
    o += hs('jars', poly([P(-7.5, 6.95, 9), P(-4.5, 6.95, 9), P(-4.5, 5.9, 9), P(-7.5, 5.9, 9)]));
    o += hs('window', poly([P(-4.0, 8.0, 9), P(-0.6, 8.0, 9), P(-0.6, 3.4, 9), P(-4.0, 3.4, 9)]));
    const ck = P(1.0, 7.4, 9);
    o += hs('clock', Ci(ck[0], ck[1], 58));
    o += hs('door', poly([P(4.2, 6.45, 9), P(7.2, 6.45, 9), P(7.2, 0, 9), P(4.2, 0, 9)]));
    o += hs('bell', poly([P(5.4, 7.25, 9), P(6.0, 7.25, 9), P(6.0, 6.45, 9), P(5.4, 6.45, 9)]));
    o += hs('sampler', poly([P(2.1, 6.4, 9), P(3.9, 6.4, 9), P(3.9, 4.0, 9), P(2.1, 4.0, 9)]));
    o += hs('porthole', sideEll(-8, 1.0, 7.9, 0.75, 0.75, ''));
    o += hs('fireplace', poly([P(7.2, 4.5, 8.0), P(6.9, 4.5, 5.0), P(8, 4.5, 5.0), P(8, 0, 5.0), P(6.3, 0, 5.5), P(6.3, 0, 7.7), P(7.2, 0, 8.0)]));
    o += hs('portrait', sideEll(7.2, 6.6, 6.8, 0.8, 1.0, ''));
    if (s.wardrobeSlid) o += hs('gap', poly([P(-8, 1.5, 1.4), P(-8, 1.5, 4.4), P(-8, 0, 4.4), P(-6.4, 0, 4.4), P(-6.4, 0, 1.4)]));
    const z0 = s.wardrobeSlid ? 4.4 : 1.4;
    o += hs('wardrobe', hull([P(-8, 6.95, z0 - 0.1), P(-6.38, 6.95, z0 - 0.1), P(-6.38, 6.95, z0 + 3.1), P(-6.5, 0, z0 + 3), P(-6.5, 0, z0), P(-8, 0, z0)]));
    if (s.wardrobeOpen) o += hs('wardrobe', q3([[-6.5, 0.4, z0 + 3], [-3.9, 0.4, z0 + 3], [-3.9, 6.3, z0 + 3], [-6.5, 6.3, z0 + 3]]));
    o += hs('doormat', poly([P(4.4, 0.8, 8.6), P(7.0, 0.8, 8.6), P(7.0, 0, 7.8), P(4.4, 0, 7.8)]));
    if (s.cat === 'doormat') { const p = P(5.95, 0, 8.4); o += hs('cat', rect(p[0] - 46, p[1] - 56, 88, 60)); }
    const bk = P(5.6, 0, 4.4);
    o += hs('basket', rect(bk[0] - 58, bk[1] - (s.cat === 'basket' ? 100 : 60), 116, s.cat === 'basket' ? 104 : 64));
    o += hs('toychest', hull([P(-4.8, 1.4, 2.0), P(-2.4, 1.4, 2.0), P(-2.4, 1.4, 0.8), P(-2.4, 0, 0.8), P(-4.8, 0, 0.8), P(-4.8, 1.4, 0.8)]));
    o += hs('model', rect(GLASS.x - 14, MY0 - 40, GLASS.w + 34, GLASS.h + 82));
    const tc = P(1.9, 3, 3.65);
    o += hs('teacup', rect(tc[0] - 34, tc[1] - 44, 66, 52));
    const pc = P(2.6, 3, 4.6);
    o += hs('pincushion', rect(pc[0] - 30, pc[1] - (s.needleInCushion ? 76 : 44), 60, s.needleInCushion ? 82 : 50));
    if (s.noteOnBench) { const np = P(-2.25, 3, 3.85); o += hs('note', rect(np[0] - 62, np[1] - 34, 124, 50)); }
    if (s.fireOut) o += hs('glass', rect(150, 270, 790, 240));
    o += hs('shopdoor', rect(1306, 520, 100, 80));
    if (!s.padlockOpen) o += hs('padlock', rect(1256, 596, 88, 112));
    return o;
  }

  // ------------------------------------------------------- the model, 2D
  function interior(c, px) {
    if (px * (c.boost || 1) < 0.0035) return R(0, 0, 1600, 1000, fill('#2c574a')) + R(0, 600, 1600, 400, fill('#7d5330')) + Ci(800, 560, 60, 'fill="#ffcf80" opacity=".5"');
    return room({ s: c.s, depth: (c.depth || 0) + 1, px, anim: c.anim, boost: c.boost, interactive: false });
  }

  function model2D(c) {
    const sideName = E.FACING[c.s.orientation];
    const W = MW[sideName];
    const px = c.px * M1;
    const k = { s: c.s, depth: c.depth, anim: c.anim, boost: c.boost, lod: lodOf(px * (c.boost || 1)) };
    let o = '';
    if (sideName === 'left') o += chimneyTopBehind(k);
    o += roofElev(k, W, sideName) + face(k, sideName, px, false) + plinth2D(W, sideName, k.lod);
    o += chimneyElev(k, sideName);
    return '<g transform="translate(' + n1(VX - (W / 2) * M1) + ' ' + n1(MY0) + ') scale(' + M1.toFixed(5) + ')">' + o + '</g>';
  }

  function face(k, sideName, px, interactive) {
    if (sideName === 'front') return faceFront(k, px, interactive);
    if (sideName === 'back') return faceBack(k, interactive);
    if (sideName === 'left') return faceLeft(k, interactive);
    return faceRight(k, interactive);
  }

  function hsR(id, x, y, w, h) { return R(x, y, w, h, 'class="hs" data-h="' + id + '"'); }

  function faceFront(k, px, interactive) {
    let o = R(0, 0, 1720, 1120, fill(C.frame));
    if (k.lod) o += R(20, 20, 1680, 1080, 'fill="none" stroke="' + C.gold + '" stroke-width="5" opacity=".75"');
    o += '<g transform="translate(60 60)" clip-path="url(#cp-room)">' + interior(k, px) + '</g>';
    o += Pa('M60 60 L400 60 L60 600 Z', 'fill="#fff" opacity=".05"');
    if (interactive) o += hsR('m.glass', 60, 60, 1600, 1000) + hsR('m.padlock', 1270, 590, 190, 220);
    return o;
  }

  function siding(W, lod) {
    let o = R(0, 0, W, 1120, fill(C.ext));
    if (lod) {
      let d = '';
      for (let y = 78; y < 1060; y += 42) d += 'M0 ' + y + 'H' + W;
      o += Pa(d, 'stroke="' + C.extLine + '" stroke-width="5"');
    }
    o += R(0, 0, 44, 1120, fill(C.trim)) + R(W - 44, 0, 44, 1120, fill(C.trim)) + R(0, 0, W, 40, fill(C.trim)) + R(0, 1050, W, 70, fill('#8e8a80'));
    return o;
  }

  function shutterPanel(x, y, w, h, lod) {
    let o = R(x, y, w, h, 'fill="#2f6058" stroke="#1f403b" stroke-width="5"');
    if (lod) for (let yy = y + 22; yy < y + h - 10; yy += 26) o += R(x + 16, yy, w - 32, 9, fill('#244a44'));
    return o;
  }

  function faceBack(k, interactive) {
    const s = k.s;
    let o = siding(1720, k.lod);
    o += R(918, 260, 344, 462, fill(C.trim)) + R(940, 280, 300, 420, fill('#1b1410'));
    if (s.shutters) {
      o += R(940, 280, 300, 420, 'fill="url(#g-warm)"') + R(1083, 280, 14, 420, fill(C.trim)) + R(940, 414, 300, 12, fill(C.trim)) + R(940, 554, 300, 12, fill(C.trim));
      o += shutterPanel(786, 280, 150, 420, k.lod) + shutterPanel(1244, 280, 150, 420, k.lod);
    } else {
      o += shutterPanel(940, 280, 150, 420, k.lod) + shutterPanel(1090, 280, 150, 420, k.lod) + Pa('M1080 480 Q1090 470 1100 480', 'fill="none" stroke="#d8b45a" stroke-width="6"');
    }
    o += R(940, 700, 300, 26, fill(C.trim));
    // the door, matching your own door from the outside (so mirrored)
    o += R(138, 418, 304, 642, fill(C.trim)) + R(160, 440, 260, 620, fill('#2f4a6b'));
    if (k.lod) for (const [x, y, h] of [[184, 466, 222], [300, 466, 222], [184, 740, 290], [300, 740, 290]]) o += R(x, y, 96, h, 'fill="none" stroke="#24395a" stroke-width="6"');
    o += Ci(198, 780, 14, 'fill="url(#g-brass)"');
    o += R(245, 704, 90, 20, 'rx="3" fill="url(#g-brass)"') + R(253, 711, 74, 6, fill('#14100c'));
    o += T(290, 400, '1', 'class="t-sign" text-anchor="middle" font-size="58" fill="url(#g-brass)" stroke="#5a4214" stroke-width="1.5"');
    if (k.lod > 1) o += T(290, 416, 'of many', 'class="t-sign" text-anchor="middle" font-size="14" fill="#5a4214"');
    o += Pa('M676 520 L676 690', 'stroke="#c9a54d" stroke-width="5" stroke-dasharray="9 5"') + Ci(676, 706, 16, 'fill="none" stroke="url(#g-brass)" stroke-width="8"') + R(664, 506, 24, 16, 'rx="3" fill="url(#g-brass)"');
    o += R(494, 540, 50, 10, fill('#2a2a2a')) + R(486, 550, 66, 96, 'rx="6" fill="#1f1f1f"') + R(496, 562, 46, 72, 'fill="#ffd27a" opacity=".85"') + G(El(519, 610, 7, 13, fill('#fff1b8')), 'class="flk2"');
    o += R(120, 1066, 340, 40, 'rx="4" fill="#8b6b3d"');
    if (k.lod > 1) o += T(290, 1094, 'WIPE YOUR PAWS', 'class="t-sign" text-anchor="middle" font-size="18" fill="#4e3a1f"');
    if (interactive) {
      o += hsR('m.door', 160, 440, 260, 620) + hsR('m.shutters', s.shutters ? 786 : 920, 260, s.shutters ? 608 : 344, 462) +
        hsR('m.mailslot', 200, 660, 180, 110) + hsR('m.bellpull', 620, 488, 112, 262) + hsR('m.doormat', 110, 1060, 360, 56) +
        hsR('m.number', 230, 326, 120, 108) + hsR('m.lantern', 462, 512, 124, 150);
    }
    return o;
  }

  function faceLeft(k, interactive) {
    const s = k.s;
    let o = siding(1020, k.lod);
    o += R(64, 0, 22, 1120, fill('#6f7a7c')) + R(56, 100, 38, 12, fill('#5a6466')) + R(56, 560, 38, 12, fill('#5a6466')) + R(56, 980, 38, 12, fill('#5a6466'));
    if (k.lod) {
      const leaf = (x, y, r) => El(x, y, 16, 10, fill('#3d7a4a') + ' transform="rotate(' + r + ' ' + x + ' ' + y + ')"');
      let ivy = Pa('M120 1050 Q160 900 140 760 Q130 640 200 560 M140 900 Q220 860 260 780', 'fill="none" stroke="#3a5a2c" stroke-width="6"');
      for (let n = 0; n < 26; n++) ivy += leaf(110 + (n * 37) % 170, 1040 - n * 19, (n * 47) % 180);
      o += ivy;
    }
    o += Ci(860, 270, 76, 'fill="url(#g-brass)"') + Ci(860, 270, 60, fill('#6e5124'));
    if (s.porthole) {
      o += Ci(860, 270, 54, fill('#2a1a10')) + R(806, 250, 70, 80, fill(s.wardrobeSlid ? '#2a1a10' : C.wardSide)) + Ci(860, 270, 54, 'fill="none" stroke="#000" stroke-width="10" opacity=".4"');
      o += G(Ci(0, 0, 54, 'fill="url(#g-brass)"') + Ci(0, 0, 44, 'fill="#2a3434" opacity=".9"'), 'transform="translate(960 270) scale(.32 1)"');
    } else {
      o += Ci(860, 270, 54, fill('#1b2424')) + El(842, 252, 14, 22, 'fill="#fff" opacity=".14"') + R(912, 262, 26, 14, 'rx="4" fill="url(#g-brass)"');
    }
    if (interactive) o += hsR('m.drainpipe', 50, 0, 50, 1120) + hsR('m.ivy', 100, 640, 210, 420) + Ci(860, 270, 96, 'class="hs" data-h="m.porthole"');
    return o;
  }

  function faceRight(k) {
    let o = siding(1020, k.lod);
    if (k.lod) o += R(240, 760, 90, 60, 'fill="#8a8f92"') + Pa('M250 770 h70 M250 785 h70 M250 800 h70', 'stroke="#5d6366" stroke-width="5"');
    return o;
  }

  function shingles(W, H, lod) {
    let o = R(0, 0, W, H, 'fill="url(#g-slate)"');
    if (lod) {
      let d = '';
      for (let y = 30, row = 0; y < H; y += 34, row++) {
        d += 'M0 ' + y + 'H' + W;
        if (lod > 1) for (let x = (row % 2) * 30; x < W; x += 60) d += 'M' + x + ' ' + (y - 34) + 'V' + y;
      }
      o += Pa(d, 'stroke="' + C.slateDark + '" stroke-width="4"');
    }
    return o;
  }

  const BOOKPOS = { front: [660, 120], back: [1060, 120], right: [360, 80], left: [660, 80] };

  function roofElev(k, W, sideName) {
    let o = '<clipPath id="cp-roof-' + W + '"><path d="M-30 0 L' + (W + 30) + ' 0 L' + (W - 160) + ' -260 L160 -260 Z"/></clipPath>';
    o += '<g clip-path="url(#cp-roof-' + W + ')"><g transform="translate(-30 -260)">' + shingles(W + 60, 260, k.lod) + '</g></g>';
    o += R(-44, -16, W + 88, 30, fill(C.trim)) + R(150, -272, W - 300, 14, fill(C.trim));
    if (k.s.roofBook) {
      const [bx, bw] = BOOKPOS[sideName];
      o += R(bx - bw / 2, -300, bw, 30, 'rx="3" fill="#8e2a26"') + R(bx - bw / 2 + 4, -294, bw - 8, 12, fill('#efe4c8'));
    }
    return o;
  }

  function plinth2D(W, sideName, lod) {
    let o = R(-80, 1120, W + 160, 80, fill('#3b2416')) + R(-80, 1120, W + 160, 10, fill('#5a3a22'));
    if (sideName === 'front' && lod) o += R(W / 2 - 170, 1138, 340, 46, 'rx="5" fill="url(#g-brass)"');
    return o;
  }

  function chimneyStack(w, lod, smoke) {
    let o = R(0, 0, w, 1520, fill(C.brick));
    if (lod > 1) {
      let d = '';
      for (let y = 40, r = 0; y < 1520; y += 40, r++) { d += 'M0 ' + y + 'H' + w; for (let x = (r % 2) * 40; x < w; x += 80) d += 'M' + x + ' ' + (y - 40) + 'V' + y; }
      o += Pa(d, 'stroke="#7a3626" stroke-width="4"');
    }
    o += R(-10, -20, w + 20, 30, fill('#7a3626'));
    if (smoke) o += G(Pa('M' + (w / 2) + ' -30 q-30 -60 10 -120 q30 -50 -10 -110', 'fill="none" stroke="#d9d3c8" stroke-width="16" stroke-linecap="round" opacity=".45"'), 'class="wisp"');
    return o;
  }

  function chimneyElev(k, sideName) {
    const smoke = !k.s.fireOut;
    if (sideName === 'front') return G(chimneyStack(90, k.lod, smoke), 'transform="translate(1720 -400)"');
    if (sideName === 'back') return G(chimneyStack(90, k.lod, smoke), 'transform="translate(-90 -400)"');
    if (sideName === 'right') return G(chimneyStack(200, k.lod, smoke) + R(30, -8, 140, 12, fill('#140c08')), 'transform="translate(620 -400)"');
    return '';
  }

  function chimneyTopBehind(k) {
    return G(R(0, 0, 200, 160, fill(C.brick)) + R(-10, -20, 220, 30, fill('#7a3626')) +
      (k.s.fireOut ? '' : G(Pa('M100 -30 q-30 -60 10 -120', 'fill="none" stroke="#d9d3c8" stroke-width="16" stroke-linecap="round" opacity=".45"'), 'class="wisp"')), 'transform="translate(200 -420)"');
  }

  // ------------------------------------------------- the model, 3D parts
  // Each returns { w, h, svg } in model units for one face of the CSS 3D house.
  function faces3D(s, pxPerUnit, anim) {
    const k = { s, anim, depth: 0, lod: lodOf(pxPerUnit) };
    const wrap = (w, h, inner) => '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none">' + inner + '</svg>';
    const out = {};
    out.front = wrap(1720, 1120, faceFront(k, pxPerUnit, true));
    out.back = wrap(1720, 1120, faceBack(k, true));
    out.left = wrap(1020, 1120, faceLeft(k, true));
    out.right = wrap(1020, 1120, faceRight(k));
    const slope = (w) => wrap(w, 306, shingles(w, 306, k.lod) + R(0, 280, w, 26, fill(C.trim)) + R(0, 0, w, 306, 'class="hs" data-h="m.roof"'));
    out.slopeFB = slope(1720);
    out.slopeLR = slope(1020);
    let top = R(0, 0, 1400, 700, fill('#4a5361')) + R(0, 0, 1400, 700, 'fill="none" stroke="' + C.trim + '" stroke-width="24"');
    if (k.lod) { let d = ''; for (let x = 70; x < 1400; x += 70) d += 'M' + x + ' 0V700'; top += Pa(d, 'stroke="#3b424e" stroke-width="4"'); }
    top += R(0, 0, 1400, 700, 'class="hs" data-h="m.roof"');
    if (s.roofBook) {
      top += R(440, 470, 130, 90, 'rx="4" fill="#000" opacity=".3"') + R(430, 455, 130, 90, 'rx="4" fill="#8e2a26"') + R(430, 455, 16, 90, fill('#6a1c1a')) +
        R(470, 480, 70, 8, fill(C.gold)) + R(470, 498, 50, 6, fill(C.gold)) + R(340, 360, 310, 290, 'class="hs" data-h="m.book"');
    }
    out.roofTop = wrap(1400, 700, top);
    const brick = (w, h) => {
      let o = R(0, 0, w, h, fill(C.brick));
      if (k.lod > 1) { let d = ''; for (let y = 40, r = 0; y < h; y += 40, r++) { d += 'M0 ' + y + 'H' + w; for (let x = (r % 2) * 40; x < w; x += 80) d += 'M' + x + ' ' + (y - 40) + 'V' + y; } o += Pa(d, 'stroke="#7a3626" stroke-width="4"'); }
      return o + R(0, 0, w, 30, fill('#7a3626')) + R(0, 0, w, h, 'class="hs" data-h="m.chimney"');
    };
    out.chimE = wrap(200, 1520, brick(200, 1520));
    out.chimS = wrap(90, 1520, brick(90, 1520));
    out.chimTop = wrap(90, 200, R(0, 0, 90, 200, fill('#7a3626')) + R(16, 20, 58, 160, 'rx="6" fill="#0c0806"') + R(0, 0, 90, 200, 'class="hs" data-h="m.chimney"'));
    const wood = (w) => wrap(w, 80, R(0, 0, w, 80, fill('#3b2416')) + R(0, 0, w, 10, fill('#5a3a22')));
    out.plinthFB = wood(1880);
    out.plinthLR = wood(1180);
    out.plinthFront = wrap(1880, 80, R(0, 0, 1880, 80, fill('#3b2416')) + R(0, 0, 1880, 10, fill('#5a3a22')) + R(770, 16, 340, 50, 'rx="5" fill="url(#g-brass)"') +
      (k.lod ? T(940, 49, 'THE THIMBLE WORKSHOP · 1:12', 'class="t-sign" text-anchor="middle" font-size="22" fill="#3b2a14"') : '') + R(740, 4, 400, 74, 'class="hs" data-h="m.plaque"'));
    let tt = Ci(1200, 1200, 1200, 'fill="url(#g-brass)"') + Ci(1200, 1200, 1130, fill('#9a7430'));
    let d = '';
    for (let n = 0; n < 48; n++) { const a = (n / 48) * Math.PI * 2; d += 'M' + n1(1200 + Math.cos(a) * 1140) + ' ' + n1(1200 + Math.sin(a) * 1140) + 'L' + n1(1200 + Math.cos(a) * 1190) + ' ' + n1(1200 + Math.sin(a) * 1190); }
    tt += Pa(d, 'stroke="#6a4e1c" stroke-width="10"') + Ci(1200, 1200, 1200, 'class="hs" data-h="m.turntable" fill="transparent"');
    out.turntable = wrap(2400, 2400, tt);
    const smoke = s.fireOut ? '' : '<svg viewBox="0 0 200 400" preserveAspectRatio="none">' + G(Pa('M100 390 q-40 -80 10 -160 q40 -70 -10 -150', 'fill="none" stroke="#d9d3c8" stroke-width="22" stroke-linecap="round" opacity=".5"'), 'class="wisp"') + '</svg>';
    out.smoke = smoke;
    return out;
  }

  // ---------------------------------------------------------- window views
  function windowView(s, c) {
    const ctx = Object.assign({ s, lod: 2 }, c || {});
    let o = '<g clip-path="url(#cp-view)">';
    switch (s.orientation) {
      case 0: o += viewClock(ctx); break;
      case 1: o += viewFire(ctx); break;
      case 2: o += viewStreet(ctx); break;
      default: o += viewWardrobe(ctx);
    }
    o += '</g>';
    o += R(0, 0, 1000, 700, 'fill="none" stroke="#4a2f1c" stroke-width="44"') + R(488, 0, 24, 700, fill('#4a2f1c')) + R(0, 226, 1000, 18, fill('#4a2f1c')) + R(0, 456, 1000, 18, fill('#4a2f1c'));
    o += Pa('M120 0 L300 0 L80 700 L-100 700 Z', 'fill="#fff" opacity=".05"');
    return o;
  }

  function giantStripes(dark) {
    let o = R(0, 0, 1000, 700, fill(dark ? '#21443a' : C.wall1));
    for (let x = -60; x < 1000; x += 240) o += R(x, 0, 120, 700, fill(dark ? '#27503f' : C.wall2)) + R(x + 120, 0, 5, 700, 'fill="' + C.pin + '" opacity=".25"');
    return o;
  }

  function viewClock(c) {
    let o = giantStripes(false);
    o += G(R(-40, 560, 330, 40, fill('#6b4527')) + R(10, 470, 80, 90, 'rx="10" fill="#2c6b56"') + R(120, 470, 80, 90, 'rx="10" fill="#e2893a"') + R(230, 470, 80, 90, 'rx="10" fill="#c9ced4"'), 'opacity=".75"');
    o += G(R(850, 470, 200, 260, fill('#5a3a22')) + R(880, 500, 160, 240, fill('#7a4f2d')), 'opacity=".8"');
    o += Ci(520, 280, 480, 'fill="url(#g-lamp)"');
    o += clockFace(520, 280, 320, 'giant', 2);
    o += Ci(520, 280, 356, 'class="hs" data-h="v.clock" fill="transparent"') + R(0, 0, 220, 450, 'class="hs" data-h="v.wall" fill="transparent"');
    return o;
  }

  function viewFire(c) {
    const s = c.s;
    let o = giantStripes(true);
    o += El(500, -60, 230, 150, fill('#2a1a10')) + El(500, -60, 190, 120, fill('#e9dfc6'));
    o += R(170, 230, 680, 60, fill('#e6dcc4')) + R(200, 290, 620, 420, fill(C.stone)) + Pa('M300 710 L300 470 Q500 330 700 470 L700 710 Z', fill(C.soot));
    if (!s.fireOut) {
      o += Ci(500, 650, 420, 'fill="url(#g-fireglow)"');
      o += G(G(Pa('M-40 0 Q-46 -40 -18 -66 Q-22 -38 -6 -30 Q-4 -76 22 -100 Q16 -56 30 -44 Q40 -60 36 -76 Q58 -40 40 0 Z', 'fill="url(#g-flame)"'), 'class="flk"'), 'transform="translate(500 700) scale(3.2)"');
    } else {
      o += El(500, 690, 190, 40, fill('#4a4644')) + G(El(470, 610, 60, 36, 'fill="#e8e4dc" opacity=".3"') + El(540, 540, 50, 30, 'fill="#e8e4dc" opacity=".2"'), 'class="wisp"');
    }
    o += Pa('M-30 520 L10 700 L240 700 L270 520 Z', fill('#b88a4a')) + El(120, 520, 150, 36, fill('#9a6f38'));
    if (s.cat === 'basket') o += G(G(catSleeping(), 'class="breathe"'), 'transform="translate(120 528) scale(2.1)"');
    o += R(160, 220, 700, 490, 'class="hs" data-h="v.fire" fill="transparent"') + R(-20, 380, 300, 330, 'class="hs" data-h="v.cat" fill="transparent"');
    return o;
  }

  function viewStreet(c) {
    let o = R(0, 0, 1000, 700, 'fill="url(#g-night)"');
    o += Pa('M0 560 L1000 520 L1000 700 L0 700 Z', fill('#1a2033'));
    for (let n = 0; n < 9; n++) o += El(80 + n * 120, 610 + (n % 2) * 30, 50, 12, 'fill="#2a3150"');
    o += R(60, 190, 160, 330, fill('#141a2b')) + R(760, 160, 220, 360, fill('#111726')) + R(90, 240, 30, 40, 'fill="#ffd27a" opacity=".6"') + R(820, 220, 30, 40, 'fill="#ffd27a" opacity=".5"');
    o += R(320, 300, 10, 260, fill('#0c0f18')) + Ci(325, 290, 18, fill('#ffe39a')) + Ci(325, 290, 120, 'fill="url(#g-warm)" opacity=".5"');
    const eye = an(c, 'eye', 3400);
    if (eye != null) {
      o += G(G(El(0, 0, 230, 120, fill('#f1ece1')) + Ci(0, 0, 92, fill('#5a7a4a')) + Ci(0, 0, 46, fill('#0b0b0b')) + Ci(-28, -30, 16, 'fill="#fff" opacity=".8"') +
        Pa('M-240 0 Q0 -190 240 0', 'fill="none" stroke="#3a2a20" stroke-width="22"'), 'class="a-eye" style="animation-delay:-' + Math.round(eye) + 'ms"'), 'transform="translate(250 330)"');
    }
    o += G(T(0, 0, 'H. THIMBLE', 'class="t-sign" text-anchor="middle" font-size="150" letter-spacing="8" fill="url(#g-gold)" opacity=".85"'), 'transform="translate(400 170) scale(-1 1)"');
    o += R(600, 0, 46, 700, fill('#17221d')) + R(646, 0, 30, 700, 'fill="#17221d" opacity=".6"');
    o += Pa('M800 0 L760 280 M800 0 L840 280', 'stroke="#c9b48a" stroke-width="5"') + R(700, 275, 200, 90, 'rx="10" fill="#efe4c8" stroke="#3a2a10" stroke-width="5"') +
      T(800, 336, 'OPEN', 'class="t-sign" text-anchor="middle" font-size="52" fill="#2c574a"');
    o += Pa('M610 520 L610 490 Q610 450 650 450 Q690 450 690 490 L690 520', 'fill="none" stroke="#0b0d10" stroke-width="18" opacity=".8"') + R(580, 510, 140, 110, 'rx="14" fill="#0b0d10" opacity=".85"');
    o += R(0, 360, 600, 340, 'class="hs" data-h="v.street" fill="transparent"') + R(0, 40, 600, 220, 'class="hs" data-h="v.letters" fill="transparent"');
    return o;
  }

  function viewWardrobe(c) {
    const s = c.s;
    let o = giantStripes(false);
    const x = s.wardrobeSlid ? 300 : 120;
    o += R(x, 90, 560, 640, fill(C.ward)) + R(x - 20, 60, 600, 50, fill(C.wardDark));
    if (s.wardrobeOpen) {
      o += R(x + 30, 130, 500, 580, fill('#1a0f0a')) + Pa('M' + (x + 180) + ' 180 L' + (x + 360) + ' 180 L' + (x + 400) + ' 640 L' + (x + 140) + ' 640 Z', fill('#7a3a2c'));
    } else {
      o += R(x + 30, 130, 500, 580, fill(C.wardPanel)) + R(x + 80, 170, 400, 220, fill(C.ward)) + R(x + 80, 440, 400, 250, fill(C.ward));
      for (let n = 0; n < 4; n++) o += Ci(x + 140 + n * 90, 415, 26, 'fill="url(#g-brass)"') + G(sym(E.SYMBOLS[n], '#3b2a14', 9), 'transform="translate(' + (x + 140 + n * 90) + ' 415) scale(.3)"');
    }
    if (s.wardrobeSlid) o += Pa('M120 700 L120 650 Q150 610 180 650 L180 700 Z', fill('#0e0906'));
    o += Ci(s.wardrobeSlid ? 140 : 900, 70, 120, 'fill="url(#g-brass)"') + Ci(s.wardrobeSlid ? 140 : 900, 70, 96, fill(s.porthole ? '#c9a46c' : '#1b2424'));
    o += R(x, 60, 600, 640, 'class="hs" data-h="v.wardrobe" fill="transparent"') + Ci(s.wardrobeSlid ? 140 : 900, 70, 130, 'class="hs" data-h="v.porthole" fill="transparent"');
    return o;
  }

  // -------------------------------------------------------------- close-ups
  function clockClose(s) {
    let o = '';
    for (let x = -50; x < 1000; x += 100) o += R(x, 0, 50, 700, fill(C.wall2));
    o = R(0, 0, 1000, 700, fill(C.wall1)) + o;
    o += clockFace(500, 350, 230, 'close', 2);
    o += Ci(500, 350, 258, 'class="hs" data-h="c.face" fill="transparent"');
    return o;
  }

  function wardrobeClose(s) {
    let o = R(0, 0, 1000, 700, fill('#5e3422'));
    let d = '';
    for (let y = 20; y < 700; y += 38) d += 'M0 ' + y + ' Q500 ' + (y + (y % 76 ? 14 : -14)) + ' 1000 ' + y;
    o += Pa(d, 'fill="none" stroke="#4e2a1a" stroke-width="3" opacity=".7"');
    o += R(130, 120, 740, 460, 'rx="34" fill="url(#g-brass)"') + R(152, 142, 696, 416, 'rx="26" fill="#b88b3c"');
    E.SYMBOLS.forEach((name, i) => {
      const x = 260 + i * 160;
      o += G(sym(name, '#3b2a14', 8), 'transform="translate(' + x + ' 205) scale(.62)"');
      o += Pa('M' + (x - 26) + ' 290 L' + x + ' 262 L' + (x + 26) + ' 290 Z', fill('#3b2a14'));
      o += Ci(x, 375, 66, fill('#3a2a14')) + Ci(x, 375, 58, 'fill="url(#g-brass)"') + Ci(x, 375, 46, fill('#1d140b'));
      o += T(x, 391, E.ROMAN[s.dials[i]], 'class="t-sign" text-anchor="middle" font-size="40" fill="#f3e2b0"');
      o += Pa('M' + (x - 26) + ' 460 L' + x + ' 488 L' + (x + 26) + ' 460 Z', fill('#3b2a14'));
      o += R(x - 60, 236, 120, 70, 'class="hs" data-dial="' + i + '" data-d="1" fill="transparent"') + Ci(x, 375, 66, 'class="hs" data-dial="' + i + '" data-d="1" fill="transparent"') +
        R(x - 60, 444, 120, 70, 'class="hs" data-dial="' + i + '" data-d="-1" fill="transparent"');
    });
    return o;
  }

  function toyClose(s) {
    let o = R(0, 0, 1000, 700, fill('#3b2618')) + Pa('M70 140 L930 140 L880 40 L120 40 Z', fill('#2f4f7a')) + Pa('M120 40 L880 40', 'stroke="url(#g-brass)" stroke-width="10"') +
      R(70, 140, 860, 530, fill('#22365a'));
    const items = [
      ['tc.fish', () => (s.fishInChest ? El(0, 20, 70, 26, fill('#f3efe6')) + El(0, 18, 56, 18, fill('#ddd6c8')) + Pa('M-46 6 Q-10 -22 34 4 L54 -14 L52 20 L34 8 Q-10 32 -46 6 Z', fill('#9fb4c4')) + Ci(-30, 2, 4, fill('#1d2a35')) + Pa('M-10 -2 Q0 8 -10 16 M6 -6 Q16 6 6 18', 'fill="none" stroke="#7d93a6" stroke-width="3"') : El(0, 20, 70, 26, fill('#f3efe6')) + El(0, 18, 56, 18, fill('#ddd6c8')))],
      ['tc.teapot', () => Pa('M-44 30 Q-52 -30 0 -34 Q52 -30 44 30 Z', fill('#f1ebdd')) + Pa('M42 -6 Q76 -16 70 -40', 'fill="none" stroke="#f1ebdd" stroke-width="10"') + Pa('M-42 -10 Q-74 -6 -62 22', 'fill="none" stroke="#f1ebdd" stroke-width="8"') + El(0, -36, 20, 6, fill('#d8b45a')) + Ci(0, -46, 8, fill('#d8b45a')) + Pa('M-30 0 Q0 14 30 0', 'fill="none" stroke="#5b8bd6" stroke-width="4"')],
      ['tc.chair', () => R(-36, -70, 72, 70, 'rx="6" fill="#7a4a2a"') + R(-30, -64, 60, 58, 'rx="4" fill="#8e2a26"') + R(-44, -4, 88, 18, fill('#8a5a32')) + R(-40, 14, 10, 50, fill('#6a3a1e')) + R(30, 14, 10, 50, fill('#6a3a1e'))],
      ['tc.ladder', () => Pa('M-30 70 L-14 -80 M30 70 L14 -80 M-27 44 L27 44 M-24 14 L24 14 M-20 -16 L20 -16 M-17 -46 L17 -46', 'stroke="#c9a46c" stroke-width="8" stroke-linecap="round"')],
      ['tc.top', () => Pa('M0 60 L-50 -10 Q0 -40 50 -10 Z', fill('#c8322c')) + Pa('M-40 -4 Q0 -24 40 -4', 'fill="none" stroke="#f2d34b" stroke-width="8"') + R(-6, -64, 12, 40, fill('#7a4a2a'))],
      ['tc.watch', () => Ci(0, 10, 54, 'fill="url(#g-brass)"') + Ci(0, 10, 44, fill('#f3efe6')) + Pa('M0 10 L0 -22 M0 10 L-20 18', 'stroke="#2b2118" stroke-width="5" stroke-linecap="round"') + Ci(0, -50, 10, 'fill="none" stroke="url(#g-brass)" stroke-width="6"')],
    ];
    items.forEach(([id, draw], n) => {
      const col = n % 3, row = Math.floor(n / 3), x = 110 + col * 270, y = 170 + row * 245;
      o += R(x, y, 240, 215, 'rx="12" fill="#1a2a47"') + R(x + 6, y + 6, 228, 203, 'rx="10" fill="#203356"');
      o += G(draw(), 'transform="translate(' + (x + 120) + ' ' + (y + 110) + ')"');
      o += R(x, y, 240, 215, 'class="hs" data-h="' + id + '" fill="transparent"');
    });
    return o;
  }

  function samplerClose() {
    let o = R(0, 0, 1000, 700, fill(C.wall1));
    for (let x = -50; x < 1000; x += 100) o += R(x, 0, 50, 700, fill(C.wall2));
    o += R(250, 30, 500, 640, fill('#3e2616')) + R(282, 62, 436, 576, fill('#efe5cf'));
    let d = '';
    for (let x = 300; x <= 690; x += 15) for (const y of [80, 618]) d += 'M' + x + ' ' + (y - 5) + 'l10 10M' + (x + 10) + ' ' + (y - 5) + 'l-10 10';
    for (let y = 95; y <= 605; y += 15) for (const x of [300, 690]) d += 'M' + x + ' ' + (y - 5) + 'l10 10M' + (x + 10) + ' ' + (y - 5) + 'l-10 10';
    o += Pa(d, 'stroke="#a83a34" stroke-width="2.4"');
    ['WHAT IS DONE', 'TO THE LIKENESS', 'IS DONE', 'TO THE THING'].forEach((l, n) => {
      o += T(500, 180 + n * 62, l, 'class="t-sign" text-anchor="middle" font-size="35" letter-spacing="1" fill="#9c2f2f"');
    });
    o += Pa('M440 490 L500 440 L560 490 Z', fill('#3d6b4f')) + R(452, 490, 96, 70, fill('#9c2f2f')) + R(488, 520, 24, 40, fill('#efe5cf')) + R(462, 500, 20, 18, fill('#efe5cf')) + R(518, 500, 20, 18, fill('#efe5cf'));
    o += Pa('M360 520 q-10 -14 0 -20 q10 -6 10 8 q0 -14 10 -8 q10 6 0 20 l-10 10 Z M620 520 q-10 -14 0 -20 q10 -6 10 8 q0 -14 10 -8 q10 6 0 20 l-10 10 Z', fill('#a83a34'));
    o += T(500, 605, 'H · T', 'class="t-sign" text-anchor="middle" font-size="30" fill="#3d6b4f"');
    return o;
  }

  // ------------------------------------------------------------------ icons
  function icon(id) {
    const tiny = (inner) => Ci(50, 50, 40, 'fill="none" stroke="#d8b45a" stroke-width="2.5" stroke-dasharray="4 5"') + G(inner, 'transform="translate(50 50) scale(.32)"');
    switch (id) {
      case 'note': return Pa('M22 18 L72 14 L80 82 L28 86 Z', fill(C.paper)) + Pa('M32 32 L68 29 M33 44 L66 41 M34 56 L62 54 M35 68 L54 67', 'stroke="#6a4b8a" stroke-width="3" stroke-linecap="round"');
      case 'needle': return Pa('M22 80 L76 20', 'stroke="#dfe3e8" stroke-width="5" stroke-linecap="round"') + El(78, 18, 6, 3, 'fill="none" stroke="#dfe3e8" stroke-width="2.4" transform="rotate(-48 78 18)"');
      case 'tinyBook': return tiny(R(-60, -44, 120, 88, 'rx="6" fill="#8e2a26"') + R(-60, -44, 16, 88, fill('#6a1c1a')) + R(-20, -16, 60, 8, fill(C.gold)));
      case 'book': return R(20, 16, 62, 70, 'rx="4" fill="#8e2a26"') + R(20, 16, 10, 70, fill('#6a1c1a')) + R(36, 30, 36, 5, fill(C.gold)) + R(36, 40, 28, 4, fill(C.gold)) + R(80, 20, 4, 62, fill('#efe4c8'));
      case 'tinyFish': return tiny(Pa('M-60 0 Q-14 -36 44 -4 L70 -26 L68 24 L44 6 Q-14 40 -60 0 Z', fill('#9fb4c4')) + Ci(-40, -4, 6, fill('#1d2a35')));
      case 'thimble': return Pa('M30 80 L30 46 Q30 18 50 18 Q70 18 70 46 L70 80 Z', fill('#d4d8dd')) + R(26, 76, 48, 8, 'rx="3" fill="#b9bec4"') + Ci(42, 40, 2.5, fill('#8d939a')) + Ci(58, 40, 2.5, fill('#8d939a')) + Ci(50, 30, 2.5, fill('#8d939a')) + Ci(50, 52, 2.5, fill('#8d939a'));
      case 'teaThimble': return icon('thimble') + El(50, 20, 17, 5, fill('#7a4a22')) + Pa('M76 30 q4 8 0 12 q-4 -4 0 -12 Z', fill('#a8774a'));
      case 'thread': return R(30, 18, 40, 10, 'rx="3" fill="#d8b45a"') + R(30, 72, 40, 10, 'rx="3" fill="#d8b45a"') + R(34, 28, 32, 44, fill('#c8322c')) + Pa('M34 38 L66 34 M34 50 L66 46 M34 62 L66 58', 'stroke="#8f201c" stroke-width="2"') + Pa('M66 60 Q86 70 80 86', 'fill="none" stroke="#c8322c" stroke-width="2.5"');
      case 'magnet': return G(magnetShape(true), 'transform="translate(50 76) scale(1.05)"');
      case 'fishingLine': return Pa('M50 6 L50 40', 'stroke="#c8322c" stroke-width="2.5"') + R(40, 4, 20, 8, 'rx="3" fill="#d8b45a"') + G(magnetShape(false), 'transform="translate(50 94) scale(.8)"');
      case 'ironKey': return G(keyShape(1), 'transform="translate(52 50) rotate(-35)"');
      case 'tinyKey': return tiny(G(keyShape(1.5), 'transform="rotate(-35)"'));
      default: return Ci(50, 50, 20, fill('#999'));
    }
  }

  // --------------------------------------------------------- animation CSS
  function css() {
    const S = kz(2.9) / kz(5.9);
    const m = (s) => 'matrix(' + s.toFixed(4) + ',0,0,' + s.toFixed(4) + ',' + n1(VX * (1 - s)) + ',' + n1(VY * (1 - s)) + ')';
    const B = P(5.6, 0.62, 4.4), D = P(3.75, 0, 8.4), kB = kz(4.4) / 100, kD = kz(8.4) / 100;
    const dx = (B[0] - D[0]) / kD, dy = (B[1] - D[1]) / kD, sc = kB / kD;
    return [
      '.a-slide{animation:a-slide 1.6s cubic-bezier(.55,0,.35,1) both}',
      '@keyframes a-slide{from{transform:' + m(S) + '}to{transform:none}}',
      '.a-catleap{animation:a-catleap 1.3s ease-in-out both}',
      '@keyframes a-catleap{0%{transform:translate(' + n1(dx) + 'px,' + n1(dy) + 'px) scale(' + sc.toFixed(3) + ')}45%{transform:translate(' + n1(dx * 0.5) + 'px,' + n1(dy * 0.5 - 170) + 'px) scale(' + ((sc + 1) / 2).toFixed(3) + ')}100%{transform:none}}',
      '.a-drop{animation:a-drop .7s cubic-bezier(.3,1.5,.5,1) both}',
      '@keyframes a-drop{from{transform:translateY(-60px);opacity:0}to{transform:none;opacity:1}}',
      '.a-fadeout{animation:a-fadeout .9s ease-out both}@keyframes a-fadeout{to{opacity:0}}',
      '.a-fadein{animation:a-fadein 1.2s ease-out both}@keyframes a-fadein{from{opacity:0}}',
      '.a-flood{animation:a-flood 1.8s ease-in both}@keyframes a-flood{0%{transform:scaleY(0)}22%{transform:scaleY(1)}75%{opacity:1}100%{transform:scaleY(1);opacity:0}}',
      '.a-steam{animation:a-steam 3.5s ease-out both}@keyframes a-steam{0%{opacity:0}18%{opacity:.62}100%{opacity:0}}',
      '.a-fog{animation:a-fog 3.5s ease-out both}@keyframes a-fog{0%{opacity:0}30%{opacity:1}100%{opacity:1}}',
      '.a-padfall{animation:a-padfall 1.1s cubic-bezier(.5,0,1,1) both}',
      '@keyframes a-padfall{0%{transform:none}15%{transform:translate(1300px,622px) rotate(-7deg) translate(-1300px,-616px)}100%{transform:translate(1330px,1150px) rotate(40deg) translate(-1300px,-616px);opacity:0}}',
      '.a-door{animation:a-door 1.5s ease-in-out both}@keyframes a-door{from{transform:none}to{transform:matrix(.1,0,0,1,1440,0)}}',
      '.a-eye{animation:a-eye 3.4s ease-in-out both}@keyframes a-eye{0%{opacity:0;transform:none}20%{opacity:1}46%{transform:none}52%{transform:scaleY(.06)}58%{transform:none}78%{opacity:1}100%{opacity:0;transform:translateX(160px)}}',
      '.flk,.flk2,.breathe{transform-box:fill-box;transform-origin:50% 100%}',
      '.flk{animation:flk .45s ease-in-out infinite alternate}.flk2{animation:flk .31s ease-in-out infinite alternate}',
      '@keyframes flk{from{transform:scale(1,1)}to{transform:scale(.9,1.12)}}',
      '.glow{animation:glow 2.1s ease-in-out infinite alternate}@keyframes glow{from{opacity:.72}to{opacity:1}}',
      '.breathe{animation:breathe 3.4s ease-in-out infinite}@keyframes breathe{50%{transform:scale(1.025,1.06)}}',
      '.wisp{animation:wisp 3.2s linear infinite}@keyframes wisp{from{transform:translateY(0);opacity:.7}to{transform:translateY(-70px);opacity:0}}',
    ].join('\n');
  }

  root.Art = {
    P, kz, GLASS, VX, VY,
    defs, room, faces3D, windowView, clockClose, wardrobeClose, toyClose, samplerClose, icon, css, sym,
  };
}(typeof globalThis !== 'undefined' ? globalThis : this));
