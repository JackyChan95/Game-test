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

  scene('k-it-isnt-a-lamp', "It Isn't a Lamp", 'dusk', [
    n("The plainest card Wren has sent. No picture on the front, only a shipping company's name in faded print."),
    note("It isn't a lamp. — W."),
    n('Four words. You read them about forty times.'),
    n('The pressed petal behind the stamp is thinner than paper and still, somehow, faintly warm.'),
    n('You hold it up to the window. The light comes through it the colour of a candle flame.'),
    say('dilly', 'The postmark is three weeks old. She sent it before the storm log. Before you found out.'),
    say('you', 'How did she know?'),
    say('dilly', 'She always said it was the barometer. I always thought it was nosiness. Takes one to know one.'),
    n('You prop the card on the windowsill and put the petal in the jar beside the twig.'),
    n('That night, for the first time, you could swear the twig leans toward it.'),
  ]),

  scene('k-on-juniper', 'On Juniper', 'dawn', [
    n('The postcard from under the back pages, unstamped. On the front, in Wren\'s hand: About Juniper.'),
    note("You'll have wondered why I didn't leave her the glasshouse. She certainly has."),
    note('She is the best grower I ever taught, better than I was at her age. She would have kept it perfectly.'),
    note("That's the trouble. She would have kept it alone: perfect rows, gloves on, nobody else's hands on the vents."),
    note("The Rose won't grow for one person. It needs someone who lets the whole town in."),
    note('She needed a rival more than she needed a glasshouse. Someone to beat her, and stay, and be kind about it.'),
    note("Don't tell her I said she's the best. She'll be insufferable. Do tell her about the twig. — W."),
    n("You read it twice, then put it in the almanac where you'll find it again."),
    n("Down the hill, Juniper's lamp is already lit. It's five in the morning. Of course it is."),
  ]),

  scene('k-the-glasshouse-remembers', 'The Glasshouse Remembers', 'noon', [
    n("This one comes in an envelope. Inside is a single page torn from a ship's log."),
    note("The back pages told you how to wake her. They didn't say why it works."),
    note('A glasshouse is mostly air and light. But it remembers: every hand on the vents, every seed, every argument about watering.'),
    note("When I was young I thought it remembered the plants. It doesn't. It remembers the people."),
    note("It remembers Juniper at nineteen, crying over a dead cutting. It remembers Ansel's mother bringing cake."),
    note("It remembers Theo's father, talking to the Rose all night. It will remember you."),
    note("That's what you have been feeding her all along. Not keepsakes. Company."),
    note("I'm coming home soon. Keep the kettle warm. — W."),
    n('You read it standing in the middle of the glasshouse, and for a moment the whole place seems to lean in to listen.'),
  ]),

  scene('k-coming-home', 'Coming Home', 'night', [
    n("The last postcard isn't posted. Wren takes it out of her coat pocket on your doorstep and hands it to you."),
    say('wren', "I wrote it on the ship. I was going to post it from the last port. Then I thought, I'll just bring it."),
    note("Dear grower. If you're reading this, the light is on. I could see it from forty miles out."),
    note("I spent thirty years trying to do it on my own, and you did it with everyone. That's the better way."),
    note('The glasshouse is yours. It was always going to be yours. I only had to find out who you were.'),
    say('wren', "Don't cry on it, the ink runs."),
    n('You prop it on the windowsill, next to the ad that started everything.'),
    say('wren', "Now. Is there tea? I've been at sea for a year and nobody makes it properly."),
    n('There is tea. Theo brings too much of it, as usual. Nobody minds.'),
  ]),
];
