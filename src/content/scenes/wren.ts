import type { Scene } from '../../core/types';
import { n, note, say, scene } from './dsl';

// Wren Ashdown's postcards (Postmarked, story-only). 8–14 lines each.

export const WREN_SCENES: Scene[] = [
  scene('k-free-to-a-good-grower', 'Free to a Good Grower', 'dawn', [
    n("You kept the ad. It's been folded and unfolded so many times it has gone soft as cloth."),
    note('Glasshouse, Wickhaven. Needs mending. Free to a good grower. One condition: enter the Lantern Fair. — W.'),
    n('It was in the back of a newspaper you only bought for the crossword, between a lost dog and a second-hand harmonium.'),
    n('You read it on a train. You read it again on the ferry. You read it a third time on the dock, while Dilly watched you read it.'),
    say('dilly', "Nobody answers that kind of ad. That's what everyone said. Wren said, the right one will."),
    say('you', 'What made her so sure?'),
    say('dilly', "She wasn't. She put a lot of ads in a lot of papers. That was the eleventh."),
    n('On the back, in pencil, is your own handwriting: the ferry time, and "why not?"'),
    n("You prop it on the windowsill where the moss can see it. You aren't sure why that feels important. It does."),
  ]),

  scene('k-from-the-southern-sea', 'From the Southern Sea', 'night', [
    n('The postcard shows a sea so blue it looks painted on. The stamp has a fish on it.'),
    note('Did you beat her? No? Good. Neither did I, the first time.'),
    note("The first year I came fourth. I cried in the bakery, and Ansel's mother gave me a whole honey cake to myself."),
    note('The second year I came second, to old Mr. Pell, who grew nothing but violets and graded everyone\'s lanterns out loud.'),
    n("You stop for a moment. Agathe's father. Of course."),
    note("I won the year after that, and nineteen more. Then I stopped. You'll want to know why. I'll tell you when I'm braver."),
    note('Put the glasshouse to bed when you are ready. It likes a long sleep. Wake it gently.'),
    note('The southern lights are green and violet here, like Starthistle when it is happy. — W.'),
    n('There is no return address. There never is.'),
  ]),
];
