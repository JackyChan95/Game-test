import type { Scene } from '../../core/types';
import { choice, n, note, opt, say, scene } from './dsl';

// Juniper Vale. Sketch 2–4 lines, Watercolor 5–8, Gilded 8–14.

export const JUNIPER_SCENES: Scene[] = [
  scene('k-gloves-on', 'Gloves On', 'dawn', [
    n('Five in the morning, frost on the path, and Juniper is already in her glasshouse pruning by lamplight, gloves on.'),
    n('You wave. She looks directly at you, then very carefully at a leaf.'),
    n('When you pass again an hour later, a second lamp has been lit by her door, angled toward the path. For you, apparently. Or for the leaf.'),
  ]),

  scene('k-rows', 'Rows', 'noon', [
    n("Juniper stops by to return a trowel you didn't know she had borrowed."),
    n('On her way out she turns one of your pots a quarter-turn toward the south panes, without asking and without stopping.'),
    say('juniper', 'Light comes from that way. It has for some time.'),
  ]),

  scene('k-cocoa-no-comment', 'Cocoa, No Comment', 'night', [
    n('After the Show there\'s a mug of cocoa on your step, still hot, with a note tied to the handle: "Don\'t read into it."'),
    n("There's a marshmallow in it. You read into it."),
  ]),

  scene('k-borrowed-shears', 'Borrowed Shears', 'noon', [
    n("You're halfway through deadheading the lilies when a pair of shears lands on the bench beside you, handles first."),
    say('juniper', 'Use those.'),
    say('you', 'Mine are fine.'),
    say('juniper', "Yours are an embarrassment. You're tearing the stems, not cutting them. The lilies can hear it."),
    n('Her shears are old, heavy and sharp enough to make you careful. The handles have been rewrapped in green tape many times.'),
    say('juniper', "They were Wren's before they were mine. She lent them to me the summer I started. I'll want them back."),
    n("She doesn't say when. Three weeks later, she still hasn't asked."),
  ]),

  scene('k-second-place-ribbons', 'Second-Place Ribbons', 'dusk', [
    n("Juniper's kitchen is spotless and has one drawer that sticks. When you open it looking for a spoon, it's full of ribbons."),
    n('Every one of them says SECOND. Lantern Fair, Lantern Fair, Lantern Fair, in neat folded rows going back years.'),
    say('juniper', 'Spoons are in the one on the left.'),
    say('you', 'You kept every one.'),
    say('juniper', "Second to Wren isn't nothing. It was the most anyone ever got."),
    n("She closes the drawer gently, the way you'd close a door on someone asleep."),
    say('juniper', 'Then she stopped entering, and I won, and it felt exactly as good as second. Spoons. Left.'),
  ]),

  scene('k-a-note-under-the-door', 'A Note Under the Door', 'dusk', [
    n("The morning after the Show, there's a folded note under your door. The handwriting stands very straight."),
    note('Your vents are open too wide. The moss is drying at the edges. Close them by a third. — J.'),
    n('Below that, smaller, as if added after a long argument with itself:'),
    note('P.S. Good show.'),
    n('You stand in the doorway in your socks and read it three times.'),
    n('You close the vents by a third. By noon the moss is brighter than it has ever been.'),
    n('You think about writing back. You think about what she would do with a note pushed under her door. Mark it in red pen, probably.'),
    n('Down the hill, the door of the white glasshouse opens, then closes again very quickly.'),
    n('You fold the note along its creases and prop it on the windowsill, where the light can get at it.'),
  ]),

  scene('k-return-post', 'Return Post', 'dawn', [
    n('It takes you four drafts and most of a candle.'),
    n('In the end you keep it short, because she would. Thank you for the advice about the vents. The moss is very happy.'),
    n('Then the P.S. You sit with the pen over the paper for a long time.'),
    choice(
      opt('"P.S. Good show yourself."', n("It's the truth, which is the only thing she would accept.")),
      opt('"P.S. Your gloves are on inside out."', n("They aren't. You want to see if she checks.")),
      opt('"P.S. Cocoa\'s on me next time."', n('It seems fair. At some point you have become someone who owes Juniper Vale a cocoa.')),
    ),
    n('At dawn you walk down the hill and push it under the white glasshouse door before you can change your mind.'),
    n("You're halfway home when you hear the door open behind you. It doesn't close for a long time."),
    n('The next morning there is a second note under your door. It says only: "Received." Then, smaller: "Noted."'),
    n('You put it on the windowsill beside the first one.'),
  ]),

  scene('epilogue-juniper', 'Correspondence: Juniper', 'dusk', [
    n('Both notes sit side by side on your windowsill: hers very straight, yours a little crooked.'),
    n("That evening a third note arrives. Not under the door this time. She knocks, hands it to you, and walks away before you can open it."),
    note("I've never kept a letter. I've kept ribbons, which is worse. I kept yours."),
    note("You're the first person since Wren who has made me want to grow better instead of just win. I don't know what to do with that."),
    note("So I'm asking. Plainly, because I'm bad at the other way."),
    note('What are we? — J.'),
    choice(
      {
        label: 'Write back as a friend',
        setFlag: ['friend', 'juniper'],
        then: [
          n('You write: The best kind of rival. The kind who leaves cocoa.'),
          n('The next morning, the cocoa on your step has two marshmallows in it.'),
        ],
      },
      {
        label: 'Write back as something more',
        setFlag: ['sweetheart', 'juniper'],
        then: [
          n("You write one line, and then you walk it down the hill yourself, because some things shouldn't go under a door."),
          n('She reads it on the step of the white glasshouse. Then, slowly, she takes off her gloves.'),
        ],
      },
    ),
  ]),

  scene('k-the-dead-twig', 'The Dead Twig', 'night', [
    n("Juniper's kitchen, late at night. She asked you in for tea and then forgot to make it."),
    n('On the windowsill is a jam jar with a twig in it, grey and dry and very straight, as if it died standing to attention.'),
    say('juniper', 'Eleven years. People tell me to throw it out. I tell them to mind their own windowsills.'),
    say('juniper', 'I used to check it every morning. In case.'),
    say('you', 'Do you still?'),
    say('juniper', 'Not every morning.'),
    n('Which means yes.'),
    n('She turns the jar a quarter-turn toward the window, exactly the way she turns your pots.'),
    say('juniper', "It isn't about the twig. She trusted me with it. Throwing it out would mean she was wrong."),
    n("Then she remembers the tea, and makes it, and doesn't mention the jar again. But she leaves the light on over the windowsill when you go."),
  ]),
];
