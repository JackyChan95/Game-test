import type { Rival } from '../core/types';

// Format: name · glasshouse · note · hue · Year-1 Lantern Fair Pebbles.
// "above" lines are said when the rival placed just above you; "below" when
// they placed just below you.

export const RIVALS: Rival[] = [
  {
    id: 'ansel',
    name: 'Ansel Lindqvist',
    glasshouse: 'the bakery roof',
    note: 'Lumpy lanterns, pure joy.',
    hue: 'dawn',
    fairScoreY1: 300,
    growthPerYear: 1.55,
    banter: {
      default: {
        above: [
          'Above someone! Is this what it feels like? I don\'t care for it. I\'ll be back down by summer.',
          'Don\'t tell anyone, but I think the judges felt sorry for my lantern.',
          'I\'m above you. I keep checking. It\'s still true.',
          'The bees did it. I only held the jar.',
          'Somebody count the pebbles again. I\'ve never stood this far up the wall.',
        ],
        below: [
          'Last again! Somebody hold my plate.',
          'Second to last! I\'m rising in the world. Slowly. Like dough.',
          'Well done. Come to the losers\' table anyway, there\'s cake.',
          'Your lantern\'s lovely. Mine\'s mostly lumps, but they\'re cheerful lumps.',
          'Beaten fair and square. Also by everyone else. It\'s a tradition.',
        ],
      },
      sweetheart: {
        above: [
          'Above you! I\'ll bake you something to make up for it.',
          'Don\'t worry, I\'ll give the place back. I was only borrowing it.',
          'I beat you! I feel terrible. I\'ve made scones about it.',
          'The bees are insufferable now. They think it was their idea.',
        ],
        below: [
          'You won! I knew it. I made a cake just in case. I always make a cake just in case.',
          'Below you, where I belong. Best seat in the harbor, I can see you from here.',
          'Look at you up there. Save me a corner of the wall.',
          'That\'s my grower. Somebody hold my plate, I need both hands to wave.',
        ],
      },
    },
  },
  {
    id: 'marlo',
    name: 'Marlo Quince',
    glasshouse: 'a houseboat',
    note: 'Ferry-kiosk clerk who grows everything in teacups.',
    hue: 'noon',
    fairScoreY1: 520,
    growthPerYear: 1.55,
    banter: {
      default: {
        above: [
          'Seven teacups and a saucer. That\'s all it took.',
          'Ferry leaves at four. So does your chance, apparently.',
          'I\'d offer you a cup of something, but they\'re all full of moss.',
          'Mind the gap, as we say at the kiosk. There\'s quite a gap.',
        ],
        below: [
          'Beaten by a glasshouse. My teacups will never forgive you.',
          'Next time I\'m using the good china.',
          'Return ticket, please. I\'ll be back.',
          'Fair enough. Your pots are bigger than my cups.',
          'I\'ll tell the whole ferry queue about you. They have nothing else to talk about.',
        ],
      },
    },
  },
  {
    id: 'agathe',
    name: 'Agathe Pell',
    glasshouse: 'Violet House',
    note: 'Retired teacher, only violets, grades your lantern aloud.',
    hue: 'dusk',
    fairScoreY1: 780,
    growthPerYear: 1.55,
    banter: {
      default: {
        above: [
          'Seven out of ten. Mostly for effort.',
          'Neat work. Untidy edges. B-minus.',
          'You may come to the front of the class next year. Not yet.',
          'A promising start. I\'ve written that on a great many reports.',
          'Violets, dear. Violets are the answer. They usually are.',
        ],
        below: [
          'Eight out of ten. I\'m deducting two for showing off.',
          'Very good. See me after.',
          'Top marks for the lantern, and a quiet word about your posture.',
          'A gold star. Don\'t let it go to your head.',
          'Well. Someone has been doing their homework.',
        ],
      },
    },
  },
  {
    id: 'brannigans',
    name: 'The Brannigan Brothers',
    glasshouse: 'the net shed',
    note: 'Fishermen, giant gourds, loud and generous.',
    hue: 'noon',
    fairScoreY1: 1100,
    growthPerYear: 1.55,
    banter: {
      default: {
        above: [
          'Bigger is better! We measured!',
          'Our gourd\'s the size of a dinghy this year. We may have to tow it home.',
          'Come to the net shed after, there\'s chowder for the whole harbor!',
          'No hard feelings! Have a fish. Have two.',
        ],
        below: [
          'Beaten by a lantern half the size of ours! We\'ll be talking about this all winter.',
          'Well grown! Our mother would have liked you. She liked anyone who beat us.',
          'Next year we\'re growing one so big you\'ll see it from the ferry.',
          'Fair and square! Loudly, but fair and square.',
          'You\'ve earned a fish. Don\'t argue, it\'s already wrapped.',
        ],
      },
    },
  },
  {
    id: 'kettering',
    name: 'Mayor Rosalind Kettering',
    glasshouse: 'the Town Hall atrium',
    note: '"Competing purely out of civic duty."',
    hue: 'dawn',
    fairScoreY1: 1250,
    growthPerYear: 1.55,
    banter: {
      default: {
        above: [
          'A strong result for the Town Hall, and therefore for everyone. You\'re welcome.',
          'I only enter to encourage participation. Winning is a regrettable side effect.',
          'Do keep it up. The town depends on healthy competition. And on me.',
          'I\'d shake your hand, but the photographer from the Gazette has gone home.',
        ],
        below: [
          'Splendid. I\'ll mention you in my address. Briefly.',
          'A civic triumph. I was hoping someone would rise to the occasion.',
          'Please don\'t tell the council. I promised them a podium.',
          'Congratulations on behalf of the people of Wickhaven, whom I represent, including in defeat.',
          'The atrium needed a quieter year anyway.',
        ],
      },
    },
  },
  {
    id: 'vantongeren',
    name: 'Prof. Ilse Vantongeren',
    glasshouse: 'the field station',
    note: 'Visiting botanist, spreadsheets, sincerely baffled by Ansel.',
    hue: 'dusk',
    fairScoreY1: 1420,
    growthPerYear: 1.55,
    banter: {
      default: {
        above: [
          'The numbers held. They usually do, if you let them.',
          'I adjusted for humidity. You should try it.',
          'Respectable. I\'ve plotted it. You\'re on the second page.',
          'Ansel finished below both of us and he\'s still smiling. I don\'t understand that man.',
          'At your current rate you\'ll overtake me in about two Years. I\'ve made a graph.',
        ],
        below: [
          'Your growth curve is… irregular. I\'d love to see your data.',
          'This was not in my model. I\'m going to need a bigger spreadsheet.',
          'Well done. Do you keep records? Please say you keep records.',
          'I have three hypotheses about your lantern, and none of them flatter me.',
          'Remarkable. I\'ll be footnoting you.',
        ],
      },
    },
  },
  {
    id: 'juniper',
    name: 'Juniper Vale',
    glasshouse: 'Vale Glasshouse',
    note: 'The champion.',
    hue: 'night',
    fairScoreY1: 1650,
    growthPerYear: 1.7,
    banter: {
      default: {
        above: [
          'Better than last time. That\'s a measurement, not a compliment.',
          'You\'re holding the lantern too low. Not that it matters from down there.',
          'Wren\'s glasshouse deserves better panes. And a better grower. One of those is easy to fix.',
          'Close your vents earlier in the evening. I\'m not helping. I\'m tired of watching.',
          'Three-time champion. You can look it up.',
        ],
        below: [
          'Enjoy it. Shows don\'t count.',
          'Beginner\'s luck is still luck.',
          'Don\'t look so pleased. Wren would have done it with half the moss.',
          'Fine. Write it down somewhere. It won\'t happen often.',
          'The judges were tired. Everyone could see it.',
        ],
      },
      byYear: {
        2: {
          above: [
            'Closer. I noticed. Don\'t make a thing of it.',
            'You\'re improving. It\'s very irritating.',
            'Your Lamp Lilies were good. The rest was crowded.',
            'I\'ll see you at the Fair. Try to keep up.',
            'If you want to know how I do it, the answer is "every morning at five."',
          ],
          below: [
            'Fine. Congratulations. Is that what you wanted?',
            'I was trying a new soil. Don\'t read into it.',
            'Your Starthistle was better than mine. I\'m going to need to sit down.',
            'That\'s twice now. I\'ve started keeping count.',
            'You did well. There. I said it. I\'m not saying it again.',
          ],
        },
        3: {
          above: [
            'Ahead by a whisker. Come to the bench tomorrow and I\'ll show you where.',
            'Not bad. Truly. Now go to bed, you look like Theo.',
            'If you\'d moved the orchids to the south wall, you\'d have had me. Next time.',
            'I\'m buying the cocoa tonight. Don\'t argue.',
            'Closer than anyone\'s come. Even her.',
          ],
          below: [
            'Well grown. I mean it, so listen.',
            'You beat me. I\'m happy for you. I\'m also going to be strange about it for a day.',
            'Next year, then. That\'s a promise, not a threat.',
            'Wren would be proud. Of both of us, probably. Mostly you.',
            'I\'ll get the cocoa. Winner\'s privilege is not having to carry it.',
          ],
        },
        4: {
          above: [
            'I\'m not easing off. You\'d never forgive me.',
            'Still the champion. Shoulder to shoulder, but still.',
            'You were brilliant. I was a little more brilliant. Tea?',
            'Next winter we split the glasshouse rounds. I\'ll take the vents.',
            'The closest anyone\'s ever come. I\'m glad it was you.',
          ],
          below: [
            'Champion. Go on, say it. You\'ve earned the right to be insufferable.',
            'I\'d be furious if it were anyone else. It isn\'t, so I\'m only mostly furious.',
            'Wren said I\'d thank you eventually. Thank you.',
            'Lead the way up the stairs. I\'ll carry my end.',
            'Don\'t get used to it. I\'m already planning next spring.',
          ],
        },
      },
      sweetheart: {
        above: [
          'I\'m still not letting you win. That would be insulting to both of us.',
          'Ahead by a nose. Come here, you\'ve got pollen on your collar.',
          'First place, and I still saved you the good seat.',
          'Don\'t sulk. I\'ll make the cocoa. With the marshmallow.',
        ],
        below: [
          'You beat me. I\'ll be gracious about it now and extremely competitive about it tomorrow.',
          'Well done. I\'ll admit it properly at home, not in front of the Mayor.',
          'Look at you. No, don\'t look at me, look at the bowl. All yours.',
          'Fine. You win. I\'m keeping the ribbon drawer, though.',
        ],
      },
    },
  },
];

// Endless: neighbouring towns join a Coastal League. Placeholder rivals until
// a content drop gives them proper write-ups.
export const COASTAL_RIVALS: Rival[] = [
  {
    id: 'saltmarsh',
    name: 'The Saltmarsh Growers',
    glasshouse: 'the reed beds, Saltmarsh',
    note: 'Placeholder rival from Saltmarsh.',
    hue: 'dusk',
    fairScoreY1: 1200,
    growthPerYear: 1.8,
    coastal: true,
    banter: {
      default: {
        above: ['Saltmarsh sends its regards. And its lanterns.', 'The reeds grow tall where we come from.'],
        below: ['Wickhaven grows them bright. We will remember.', 'A long walk home along the marsh, then.'],
      },
    },
  },
  {
    id: 'gullsreach',
    name: "Gull's Reach Co-operative",
    glasshouse: "the cliff houses, Gull's Reach",
    note: "Placeholder rival from Gull's Reach.",
    hue: 'noon',
    fairScoreY1: 1400,
    growthPerYear: 1.8,
    coastal: true,
    banter: {
      default: {
        above: ['Up on the cliffs we get the light first.', 'The gulls will be unbearable about this.'],
        below: ['Well grown, Wickhaven. The gulls are sulking.', 'We will be back with a taller lantern.'],
      },
    },
  },
  {
    id: 'portember',
    name: 'Port Ember Conservatory',
    glasshouse: 'the old foundry, Port Ember',
    note: 'Placeholder rival from Port Ember.',
    hue: 'dawn',
    fairScoreY1: 1600,
    growthPerYear: 1.8,
    coastal: true,
    banter: {
      default: {
        above: ['Port Ember keeps its furnaces warm all winter.', 'The foundry thanks you for a fine contest.'],
        below: ['Hot work, losing to you. We will cool off on the ferry.', 'The furnaces are banked. Until next year.'],
      },
    },
  },
];

export const RIVAL_BY_ID: Record<string, Rival> = Object.fromEntries([...RIVALS, ...COASTAL_RIVALS].map((r) => [r.id, r]));
