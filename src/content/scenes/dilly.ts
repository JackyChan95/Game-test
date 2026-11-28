import type { Scene } from '../../core/types';
import { choice, n, note, opt, say, scene } from './dsl';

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

  scene('k-midnight-sorting', 'Midnight Sorting', 'night', [
    n('The week before the Fair, the Post Office stays lit until midnight.'),
    n('A thousand invitations: one for every house in Wickhaven, and a few for people who left and are invited anyway.'),
    say('dilly', "Ferris, Fisher, Fitch. You do the F's. I'll do the rest of the alphabet."),
    n('You sort by lamplight with your sleeves rolled up. Dilly works twice as fast and talks the whole time.'),
    say('dilly', "That one's for Mrs. Orme's son in the city. He never comes, and she sends it anyway, and so do I."),
    n('Near midnight she picks up an invitation, reads the name, and goes very quiet.'),
    n('It says MARGOT FAIRWEATHER. The address is in the city.'),
    say('dilly', "I send her one every year. It's the only thing I send her."),
    say('dilly', "She's never come. But she's never sent one back, either."),
    n('She puts it on the outgoing pile, very carefully, right on top.'),
  ]),

  scene('k-dear-margot', 'Dear Margot', 'dusk', [
    n("Dilly is at the counter after closing, a single sheet of paper in front of her and a pen she hasn't uncapped."),
    say('dilly', "Thirty-one letters in that drawer, and I've decided to write a new one. The old ones are all wrong."),
    say('dilly', "They're all about being right. I don't want to be right any more. I want my sister."),
    n("She writes. You don't read it. You go and make tea in the back and take a long time about it."),
    n("When you come back she's folding the letter into thirds, very neatly, the way she folds everyone else's."),
    say('dilly', "Seal it for me. My mouth's gone dry."),
    choice(
      opt('Lick the envelope', n('You do. It tastes of glue and nerves.')),
      opt('Use the sponge, like a professional', say('dilly', "Correct. I've trained you well.")),
    ),
    n('She writes MARGOT on the front in capitals, and then, after a moment, a small x underneath.'),
    say('dilly', "There, sealed. That's the hardest part; posting it is just walking."),
    n('She puts it in her coat pocket, over her heart, and pats it twice.'),
  ]),

  scene('k-dear-dilly', 'Dear Dilly', 'dawn', [
    n('Three weeks later a letter arrives at the Wickhaven Post Office, addressed to the postmistress.'),
    n('Dilly recognizes the handwriting from across the room and has to sit down on a mailbag.'),
    say('dilly', "Read it to me. No, don't, I'll read it. You hold the lamp."),
    note("Dear Dilly. You absolute idiot. I've been waiting eleven years for you to write first. I was going to wait twenty."),
    note("I got every invitation. I kept them all. I've got a drawer too."),
    n('Dilly makes a sound that is a laugh and a sob at the same time, and then several more of them.'),
    note("I'm coming for the Fair. Save me a pebble, and a seat at that losers' table you write about. — M."),
    say('dilly', "She's coming to the Fair. I need to clean the flat. I need to clean the whole town."),
    n('She reads it four more times, out loud, laughing harder each time, then pins it up behind the counter where she can see it while she works.'),
  ]),

  scene('epilogue-dilly', 'Correspondence: Dilly', 'dusk', [
    n("Dear Margot and Dear Dilly sit side by side on your windowsill: two sisters' handwriting, finally on the same shelf."),
    n('That evening there is a letter in your box. Hand-delivered: no stamp, no postmark.'),
    note("I spend all day carrying other people's words. I'm not used to writing my own."),
    note("You stood beside me at the slot when I couldn't let go of the letter. Nobody's ever done that for me."),
    note("So I'll say it before I lose my nerve, which is my whole problem, as you know."),
    note('What should I write on your envelopes from now on? — D.'),
    choice(
      {
        label: 'Write back as a friend',
        setFlag: ['friend', 'dilly'],
        then: [
          note('Friend, care of the Post Office. Deliver daily.'),
          n('The next morning your post arrives tied with a ribbon, which is against every regulation she has.'),
        ],
      },
      {
        label: 'Write back as something more',
        setFlag: ['sweetheart', 'dilly'],
        then: [
          n('You write your answer on the envelope itself, in capitals, the way she writes MARGOT.'),
          n('She reads it at the counter, goes pink to the ears, and stamps it RECEIVED so hard the counter shakes.'),
        ],
      },
    ),
  ]),
];
