'use strict';
/* Hollow Acre: boot and the main loop. */

(() => {
  const cv = document.getElementById('cv');
  let last = 0;
  let errors = 0;

  function start(hot) {
    loadFamily();
    Render.init(cv);
    UI.init();
    Input.init(cv, () => UI.blocking());
    window.addEventListener('resize', () => Render.resize());
    // Time stands still while the game is out of sight.
    window.addEventListener('blur', () => { if (UI.screen === 'game' && !UI.blocking()) UI.openModal('pause'); });
    if (hot && hot.S && !hot.S.demo) {
      S = hot.S;
      computeMods();
      UI.enterGame();
    } else UI.showTitle('main');
    requestAnimationFrame(frame);
  }

  function frame(t) {
    const dt = last ? Math.min(0.05, (t - last) / 1000) : 1 / 60;
    last = t;
    try {
      if (S) {
        const live = UI.screen === 'game' && !UI.blocking() && !S.demo;
        if (live) update(dt, Input.read(dt));
        Render.draw(dt, live);
      }
      UI.tick(dt);
    } catch (e) {
      if (errors++ < 5) console.error(e);
    }
    requestAnimationFrame(frame);
  }

  // Keep the run across live reloads of the page while it is being edited.
  window.claude?.hot?.snapshot?.(() => (S && !S.demo ? { S } : {}));
  if (window.claude?.hot?.ready) window.claude.hot.ready(start);
  else start(window.claude?.hot?.data ?? {});
})();
