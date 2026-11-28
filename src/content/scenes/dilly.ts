import type { Scene } from '../../core/types';
import { n, say, scene } from './dsl';

// Odile "Dilly" Fairweather. Sketch 2–4 lines, Watercolor 5–8, Gilded 8–14.

export const DILLY_SCENES: Scene[] = [
  scene('k-special-delivery', 'Special Delivery', 'dawn', [
    n("Dilly hands over the first envelope and doesn't let go of it straight away."),
    say('dilly', "That one's been in my satchel since spring. I may have held it up to the light. Professionally."),
    say('dilly', "It's a nice one. You'll like it. Don't tell me what it is; I already know."),
  ]),

  scene('k-coast-road', 'Coast Road', 'noon', [
    n('The coast road in sideways rain, and Dilly on her red bicycle pedaling straight into it.'),
    say('dilly', "The post goes out. That's the whole rule. It doesn't say anything about weather."),
    n("She's soaked to the skin and grinning. The letters, in their oilskin satchel, are bone dry."),
  ]),

  scene('k-strictly-confidential', 'Strictly Confidential', 'noon', [
    say('dilly', "I'm not telling you this. The Mayor buys her violets from Agathe Pell and passes them off as Town Hall-grown."),
    say('dilly', "I'm also not telling you that Agathe knows, and has started charging double."),
    n('She stamps your parcel very hard and looks extremely innocent.'),
  ]),

  scene('k-stamp-album', 'Stamp Album', 'noon', [
    n('Behind the counter Dilly keeps a fat album with a cracked leather spine.'),
    say('dilly', "Every place a Wickhaven letter has ever gone, I've got the stamp. The ones that came back, anyway."),
    n('She turns the pages for you: islands, capitals, a lighthouse on a rock somewhere very cold, a city with a cathedral on every stamp.'),
    say('dilly', "That's where Mrs. Orme's son lives, and that's where the Brannigans' cousin went whaling. That one's a mystery: the letter came back unopened."),
    say('you', 'Have you been to any of them?'),
    say('dilly', "I've been everywhere in this book. Sitting right here."),
    n('One page near the back has no stamps at all, only the name of a city written lightly in pencil. She turns past it without looking.'),
  ]),

  scene('k-return-to-sender', 'Return to Sender', 'dusk', [
    n("You're helping Dilly sort the evening post when you open the wrong drawer."),
    n('It is full of letters. Stamped, sealed, addressed in her quick hand, and never posted. Most of them say MARGOT on the front.'),
    say('dilly', "That's not the outgoing drawer."),
    say('you', "Who's Margot?"),
    say('dilly', 'My sister, in the city. We had words years ago, mostly mine.'),
    say('dilly', "I write to her every month and just don't send them. Very efficient. Saves on stamps."),
    n('She closes the drawer with her hip, hands you a stack of seed catalogues to sort, and talks about the weather for twenty minutes without stopping.'),
  ]),
];
