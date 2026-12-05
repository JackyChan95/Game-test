import type { Scene } from '../../core/types';
import { n, note, say, scene } from './dsl';

// Around Wickhaven: one scene for each restoration, when its last stage is done.

export const TOWN_SCENES: Scene[] = [
  scene('restore-pier', 'The Old Pier', 'dusk', [
    n('The mail boat comes in at dusk, the way it did thirty years ago, and ties up at Wickhaven pier as if it had never stopped.'),
    n('Dilly is waiting at the end, in her best scarf, with the Post Office keys on a string around her neck.'),
    say('dilly', "One sack for Wickhaven, signed for by the postmistress. On her own pier."),
    n('Lamp Lilies glow along the rail, one on every post. The boat sounds two short blasts as it leaves, and then one long.'),
    say('dilly', "Mum used to stand right here. I used to think she was waiting for the post."),
    say('dilly', 'She was waiting for the light to reach the end of the pier. It does now.'),
  ]),

  scene('restore-bandstand', 'The Bandstand', 'night', [
    n('Fair night, and for the first time in living memory there is music on the bandstand.'),
    n("It is not good music. The Brannigans have a fiddle each and opinions about tempo. The Professor plays a triangle with tremendous precision."),
    say('ansel', "Grandmother said they used to dance here until the lanterns burned down. I've brought spare lanterns."),
    n('Lantern Gourds hang from the rafters like moons, and the Moonmelons on the steps glow so warmly that nobody needs a coat.'),
    n('Ansel dances with everyone, badly and with enormous joy, and then makes everyone eat cake.'),
    say('ansel', 'Best losers\' table ever. And it has a roof.'),
  ]),

  scene('restore-school', 'The School Garden', 'dawn', [
    n("The children's lantern has a face drawn on it, and one side is taller than the other, and it is the best thing at the Harvest Show."),
    n('Thirty children stand behind it in a row, almost straight, in thirty pairs of borrowed gloves.'),
    say('juniper', "They measured nothing. They argued about everything. They did it themselves."),
    say('juniper', "I wanted to fix the left side. I didn't. Wren would be very surprised."),
    n('When the town walks the line, every grower drops a pebble in the children\'s bowl, Juniper first.'),
    say('juniper', "Second place for me, then. Don't tell anyone I'm glad."),
  ]),

  scene('restore-stair', 'The Lighthouse Stair', 'night', [
    n('Step two hundred and eleven, painted on Fair night, sea-green like the other two hundred and ten.'),
    n('Theo stands back at the top with the brush still in his hand and paint on his sleeve.'),
    say('theo', 'Every step, one a night. I logged them all. It took less time than I thought, because you kept coming to help.'),
    n('There is an orchid on every landing, and the whole stair smells of salt and green things.'),
    note('Stair finished. Two hundred and eleven. Counted twice, with company. — T.A.'),
    say('theo', "Shall we walk down? I'll count; you don't have to. Nobody ever has to, now."),
  ]),

  scene('restore-lanternwalk', 'The Lantern Walk', 'night', [
    n('The harbor wall on Fair night, and a lantern on every post, each one lit by a different grower.'),
    n('Nell Carrow lit one. So did Wynn, and Augustin, and every child at the school, and Mrs. Orme, and the goose, more or less.'),
    say('wren', 'I drew this on a napkin twenty years ago. I never thought I would see it lit.'),
    say('wren', "It isn't a lamp. It's everyone. It always was."),
    n('Your lantern is the last one on the wall, at the end by the lighthouse, and it is not the brightest, and you find you do not mind at all.'),
    n('From the gallery, Theo flashes the light twice, and the whole wall flickers back.'),
  ]),
];
