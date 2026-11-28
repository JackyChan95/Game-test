import type { Scene } from '../../core/types';
import { choice, n, note, opt, say, scene } from './dsl';

// Ansel Lindqvist. Sketch 2–4 lines, Watercolor 5–8, Gilded 8–14.

export const ANSEL_SCENES: Scene[] = [
  scene('k-flour-handprint', 'Flour Handprint', 'dawn', [
    n('Ansel shakes your hand at the bakery door, delighted to see you, both his hands white to the wrist.'),
    n("You don't notice the floury print on your sleeve until the afternoon. By then you've decided to leave it."),
  ]),

  scene('k-bee-in-your-hair', 'Bee in Your Hair', 'noon', [
    say('ansel', "Don't move."),
    say('ansel', "There's a bee in your hair. She likes you. She's checking whether you're a flower."),
    n('You stand very still in the sun for what feels like a year. Eventually the bee decides you are not a flower, and Ansel looks a little disappointed on your behalf.'),
  ]),

  scene('k-losers-table', "Losers' Table", 'night', [
    n('After the Show, the back room of the bakery: a long table, mismatched chairs, and a honey cake the size of a cartwheel.'),
    say('ansel', "Losers' table! Everyone who didn't win, sit down. That's nearly everybody, which is the point."),
    n('The Brannigans are already on their second slices. Even the Professor has come, with a notebook, "for research."'),
  ]),

  scene('k-last-place-again', 'Last Place, Again', 'dusk', [
    n("Ansel's lantern is, by any measure, the worst on the harbor wall."),
    n('It is lumpy and lopsided and lit by a single, very enthusiastic Lamp Lily. Someone has drawn a face on it. Ansel has drawn a face on it.'),
    say('ansel', "Isn't he wonderful? I call him Gustav."),
    say('you', "You know you'll come last."),
    say('ansel', "I always come last. Do you know how freeing that is? I get to just enjoy everyone else's lanterns."),
    say('ansel', "Besides, someone has to make the winner feel they've won something. Last place is a very important job."),
    n("A child drops a pebble in his bowl because Gustav is the only lantern with a face. Ansel is ecstatic for the rest of the night."),
  ]),

  scene('k-hives-at-cairn-head', 'The Hives at Cairn Head', 'noon', [
    n("Ansel's hives sit on the headland at Cairn Head, a row of white boxes facing the sea."),
    n("There's a gap in the row. Then another."),
    say('ansel', 'Six last year. Four this year. The winters keep getting longer and the flowers keep coming later.'),
    say('ansel', 'Bees are tougher than people think. But they need somewhere warm to wait for spring.'),
    n('He lifts a lid. The bees inside are slow and gold and humming one low note.'),
    say('ansel', "There. They're all fine, for now."),
    n("On the walk down he talks about cake the whole way, which you are beginning to understand is what Ansel does when he's worried."),
  ]),

  scene('k-grandmothers-recipe', "Grandmother's Recipe", 'dawn', [
    n('Ansel slides a card across the bakery counter, written out in pencil, the corners already soft.'),
    say('ansel', "My grandmother's cardamom buns. The real ones. Not the ones I sell; those are the ones I tell people are the real ones."),
    n('The handwriting is his, careful and round. At the top, copied from older ink: "For whoever needs feeding."'),
    say('ansel', 'She wrote that on the original. It lives in a biscuit tin with her reading glasses.'),
    say('you', "Ansel, I can't take your family recipe."),
    say('ansel', "You can if you bake it. A recipe's no good in a drawer. It's like a letter nobody posts."),
    note("Knead until it feels like an earlobe. (Grandmother's instruction. I don't know either.)"),
    say('ansel', "Bake them on a cold morning for somebody who hasn't had breakfast. That's the most important ingredient."),
    n('You prop the card on the windowsill next to the moss. It smells faintly of cardamom for weeks.'),
  ]),

  scene('k-your-variation', 'Your Variation', 'dusk', [
    n('The third time you bake the buns, you change one thing and write it in the margin of the card in tiny letters.'),
    choice(
      opt('"More cardamom."', n("Almost twice as much. You're not sure about it. You're a little sure about it.")),
      opt('"A twist of orange peel."', n('Grated fine, from the one orange the grocer had all week.')),
      opt('"Brush with honey from Cairn Head."', n("Ansel's honey, which you suspect is the point.")),
    ),
    n('You forget about it until a week later, when Ansel arrives at the glasshouse with a tray under a tea towel.'),
    say('ansel', 'I tried your variation.'),
    n('He lifts the towel. The buns are perfect. He looks as if he might cry, and then he does, a little, cheerfully.'),
    say('ansel', 'My grandmother changed the recipe every year until she died. She said a recipe that stops changing is just a list.'),
    say('ansel', "Nobody's changed it since. I didn't dare."),
    n('He copies your note onto the original card in the biscuit tin, in pencil, so it can come out if it ever needs to.'),
    n("It won't need to."),
  ]),

  scene('epilogue-ansel', 'Correspondence: Ansel', 'dawn', [
    n('The recipe card is back in its tin with your note in the margin, and the buns have become a Thursday thing.'),
    n("This Thursday there's a letter under the tea towel."),
    note("I'm better at saying things with butter. But I'm trying."),
    note('You came to the losers\' table and kept coming even after you started winning. Nobody does that.'),
    note("I baked a question into a bun, and then I panicked and ate the bun, so I'm writing it down instead."),
    note("What would you like us to be? — A. (P.S. There's another bun. It's just a bun.)"),
    choice(
      {
        label: 'Write back as a friend',
        setFlag: ['friend', 'ansel'],
        then: [
          note('Thursday people. Always. Bring the bun.'),
          say('ansel', "Thursday people! I'm putting that on a sign."),
        ],
      },
      {
        label: 'Write back as something more',
        setFlag: ['sweetheart', 'ansel'],
        then: [
          n('You write your answer on the back of the recipe card, under "For whoever needs feeding."'),
          n('He reads it at the bakery counter with flour on his face and has to sit down on a sack of sugar.'),
        ],
      },
    ),
  ]),

  scene('k-winter-bees', 'Winter Bees', 'night', [
    n("The first night the bees spend in the glasshouse, you can't sleep for the sound."),
    n('Not loud. A low, warm hum, like a kettle that never quite boils.'),
    n('You go down in your coat at two in the morning and find Ansel already there, sitting on an upturned crate by the hives.'),
    say('ansel', "I couldn't sleep either. I keep thinking they'll hate it."),
    say('ansel', 'Listen to them, though. That\'s the happy note. They only make that one in summer.'),
    n('A single bee drifts up to the jam jar, circles the glowing leaf twice, and settles on the rim.'),
    say('ansel', "She's checking whether it's a flower."),
    say('you', 'Is it?'),
    say('ansel', "It's something better. She knows. Bees always know."),
    n('You sit there until dawn, the two of you and four hives and one small leaf, keeping each other warm.'),
  ]),
];
