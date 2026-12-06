// STORY: THE MIDNIGHT MUSEUM
// You dozed off on a school trip, and woke up after closing time. The doors
// are locked and the lights are dim. Find a way out through the galleries.
// Shared sprites for the story live here.
(function () {
  const { gfx } = window.ER;
  const D = gfx.define;

  ER.registerStory({
    id: 'museum',
    title: 'Midnight Museum',
    blurb: 'You fell asleep on a school trip. Now the museum is closed... with you inside!',
  });

  D('floor_marble', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 0); p.hline(0, 15, 16, 1); p.vline(15, 0, 16, 1);
    p.line(2, 4, 6, 6, 1); p.line(6, 6, 8, 5, 1); p.line(10, 11, 13, 13, 1);
  });
  D('wall_museum', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 1); p.rect(0, 0, 16, 3, 2); p.hline(0, 3, 16, 3);
    p.vline(0, 4, 9, 2); p.vline(8, 4, 9, 2);
    p.rect(0, 13, 16, 1, 2); p.rect(0, 14, 16, 2, 3);
  });
  D('plaque', 16, 16, (p) => { p.box(3, 4, 10, 7, 0, 3); p.hline(5, 6, 6, 2); p.hline(5, 8, 4, 2); });
  D('plinth', 16, 16, (p) => { p.box(2, 6, 12, 10, 0, 3); p.hline(3, 8, 10, 1); });
  D('bench', 16, 16, (p) => { p.box(0, 6, 16, 5, 1, 3); p.rect(1, 11, 2, 5, 3); p.rect(13, 11, 2, 5, 3); });
  D('statue', 16, 16, (p) => {
    p.box(2, 11, 12, 5, 1, 3);
    p.circle(8, 3, 2, 3); p.circle(8, 3, 1, 0);
    p.rect(6, 6, 4, 5, 3); p.rect(7, 6, 2, 5, 0); p.line(6, 6, 3, 9, 3); p.line(10, 6, 13, 3, 3);
  });
  D('museumdoor', 16, 16, (p) => {
    p.rect(0, 0, 16, 16, 3); p.rect(1, 1, 14, 15, 2);
    p.vline(8, 1, 15, 3); p.rect(5, 8, 2, 2, 0); p.rect(10, 8, 2, 2, 0);
  });
})();
