import type { FirstDef } from '../core/types';

// One-time achievements. Each pays Stamps once, the first time it happens.
export const FIRSTS: FirstDef[] = [
  { id: 'first-plant', title: 'Something Green', desc: 'Plant your first Glowmoss.', stamps: 40 },
  { id: 'first-tend', title: 'A Light Touch', desc: 'Tend the glasshouse.', stamps: 20 },
  { id: 'first-upgrade', title: 'Putty and Patience', desc: 'Buy your first upgrade.', stamps: 40 },
  { id: 'every-plant', title: 'A Full Bench', desc: 'Grow every kind of plant Year 1 offers.', stamps: 150 },
  { id: 'milestone-25', title: 'Two Dozen and One', desc: 'Own 25 of a single plant.', stamps: 60 },
  { id: 'milestone-100', title: 'A Hundred Lights', desc: 'Own 100 of a single plant.', stamps: 120 },
  { id: 'milestone-200', title: 'Overgrown', desc: 'Own 200 of a single plant.', stamps: 200 },
  { id: 'first-placed', title: 'On the Windowsill', desc: 'Put a keepsake on the sill.', stamps: 40 },
  { id: 'first-envelope', title: 'Special Delivery', desc: 'Open an envelope.', stamps: 30 },
  { id: 'first-watercolor', title: 'A Wash of Colour', desc: 'Find a Watercolor keepsake.', stamps: 60 },
  { id: 'first-gilded', title: 'Gold at the Edges', desc: 'Find a Gilded keepsake.', stamps: 150 },
  { id: 'first-level', title: 'Pressed Flat', desc: 'Level up a keepsake.', stamps: 40 },
  { id: 'first-star', title: 'Second Bloom', desc: 'Give a keepsake a bloom star.', stamps: 60 },
  { id: 'first-harmony', title: 'All of a Colour', desc: 'Make a Harmony on the sill.', stamps: 100 },
  { id: 'first-wholeday', title: 'A Whole Day', desc: 'Dawn to Night, left to right.', stamps: 100 },
  { id: 'first-bond', title: 'Good Company', desc: 'Form a Bond on the sill.', stamps: 100 },
  { id: 'first-correspondence', title: 'Correspondence', desc: 'Both halves of a pair, side by side.', stamps: 200 },
  { id: 'first-arrangement', title: 'A Place for Everything', desc: 'Save an arrangement.', stamps: 40 },
  { id: 'first-daily-post', title: 'Second Post', desc: 'Collect the Daily Post.', stamps: 30 },
  { id: 'first-show', title: 'Entered', desc: 'Enter your first Show.', stamps: 60 },
  { id: 'first-podium', title: 'On the Wall', desc: 'Place in the top three.', stamps: 150 },
  { id: 'first-win', title: 'First Place', desc: 'Win an event.', stamps: 250 },
  { id: 'beat-juniper', title: 'Above Juniper', desc: 'Place above Juniper at any event.', stamps: 200 },
  { id: 'first-rest', title: 'Put to Bed', desc: 'Put the glasshouse to bed for the winter.', stamps: 100 },
  { id: 'first-almanac', title: 'Marginalia', desc: 'Learn something from the Almanac.', stamps: 60 },
  { id: 'first-offering', title: 'An Offering', desc: 'Give Glow to the twig in the jar.', stamps: 150 },
  { id: 'pressbook-half', title: 'Half a Pressbook', desc: 'Own 19 different keepsakes.', stamps: 200 },
  { id: 'pressbook-full', title: 'Every Page', desc: 'Own all 38 keepsakes.', stamps: 400 },
  { id: 'visitor', title: 'Visiting Grower', desc: 'Welcome a visiting grower to your League.', stamps: 50 },
];

export const FIRST_BY_ID: Record<string, FirstDef> = Object.fromEntries(FIRSTS.map((f) => [f.id, f]));
