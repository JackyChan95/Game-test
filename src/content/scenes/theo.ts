import type { Scene } from '../../core/types';
import { choice, n, note, opt, say, scene } from './dsl';

// Theo Adeyemi. Sketch 2–4 lines, Watercolor 5–8, Gilded 8–14.

export const THEO_SCENES: Scene[] = [
  scene('k-night-10957', 'Night 10,957', 'night', [
    n('Theo leaves the logbook open on the lamp-room windowsill so the page can dry.'),
    note("Night 10,957. Fog by four. Wind southwest. No light. New grower in Wren's glasshouse."),
    n("It's the first entry in thirty years with somebody else in it."),
  ]),

  scene('k-thermos', 'Thermos', 'dawn', [
    n("You find Theo on the glasshouse step at dawn with a thermos in each hand, looking like he hasn't slept. He hasn't."),
    say('theo', 'Fog came in at two and went out at five. I watched the whole thing. One of these is for you.'),
    n('The tea is strong enough to stand a spoon in. You drink it anyway, side by side, watching the harbor wake up.'),
  ]),

  scene('k-ship-lights', 'Ship Lights', 'night', [
    n('From the lamp room you can see the fishing boats coming home: small lights on black water, one after another.'),
    say('theo', "Eleven, twelve. That's the Margaret Ann; she's always last."),
    n('He writes the number in the margin of the logbook. Every boat, every night, for thirty years.'),
  ]),

  scene('k-weather-glass', 'Weather Glass', 'noon', [
    n("Theo taps the barometer on the lamp-room wall with one knuckle, gently, like knocking on a friend's door."),
    say('theo', "Watch the needle. If it drops while you're looking, take your washing in."),
    say('theo', "It's falling now. Slowly. Fog by four."),
    say('you', 'You can tell that from a needle?'),
    say('theo', 'From the needle, and the gulls sitting down, and my left knee.'),
    n('You check the clock at four. The fog arrives at two minutes past, apologetically, all at once.'),
    say('theo', 'Wren could do it by smell. I never got that good.'),
  ]),

  scene('k-211-stairs', '211 Stairs', 'dusk', [
    n('You and Theo climb the lighthouse at dusk, counting aloud.'),
    say('theo', 'Ninety-eight. Ninety-nine.'),
    say('you', 'A hundred and one.'),
    say('theo', "A hundred. You skipped one. I'll allow it."),
    n('Somewhere in the hundred and sixties you both lose count at the same moment and stand on a narrow iron stair in the dark, laughing.'),
    say('theo', "My father knew it by heart. He said you never needed the number. Your legs remember."),
    n('You start again from "about a hundred and seventy," which Theo says is close enough for lighthouse work.'),
  ]),

  scene('k-torn-out-page', 'Torn-Out Page', 'night', [
    n('Theo is waiting at the bottom of the lighthouse stairs, holding something folded very small.'),
    say('theo', "I don't tear pages out. Thirty years, and I've never torn one out."),
    n('He unfolds it. A single page of the logbook, the paper soft at the edges from handling.'),
    note("Night 10,957. Fog by four. Wind southwest. No light. New grower in Wren's glasshouse. Lamp on in the glasshouse past midnight. First time in years. Checked twice to be sure."),
    say('theo', 'I copied it out first, so the log is still whole. This is the original; the log has the copy.'),
    say('you', 'Why give it to me?'),
    say('theo', "Because it's the first night in thirty years I wrote down something that started, instead of something that stopped."),
    n("He presses it into your hands and goes up the stairs very quickly, counting out loud so he doesn't have to say anything else."),
    n('You take it home and prop it on the windowsill. The pencil has smudged a little where his thumb held it.'),
  ]),

  scene('k-a-page-back', 'A Page Back', 'dawn', [
    n('Theo falls asleep in the lamp room one dawn, in the chair by the window, the logbook open on his knee.'),
    n("It's the first time you've ever seen him asleep. You don't want to wake him. You also don't want the page to be blank."),
    n('You take his pencil.'),
    choice(
      opt('Write the weather, properly', note('Clear at dawn. Wind light, northerly. Keeper asleep. Light: still out, but somebody is working on it.')),
      opt('Write something for him', note('Keeper asleep at his post. Allowed, just this once. — your neighbour on the hill.')),
    ),
    n('You put the pencil back exactly where it was and go down two hundred and eleven stairs as quietly as you can.'),
    n('That evening the logbook is on your doorstep. Under your entry, in his careful hand: "Confirmed. — T.A."'),
    n('Below that, smaller: "Thank you for not waking me. Please do next time. I would have liked the company."'),
    n('You carry the logbook back up the hill. It is heavier than it looks.'),
  ]),

  scene('epilogue-theo', 'Correspondence: Theo', 'night', [
    n('The torn-out page and the page you wrote sit side by side on the windowsill, one in his pencil, one in yours.'),
    n('Theo comes down from the lighthouse in daylight, which he never does, and hands you an envelope.'),
    say('theo', "I didn't want to put it in the log. Some things shouldn't be official."),
    note("For thirty years I've written down every night. Fog, wind, boats, no light."),
    note("Lately there's a line I keep wanting to add, and it isn't weather. It's you."),
    note("Tell me what to write. I'll write it exactly as you say. — Theo"),
    choice(
      {
        label: 'Write back as a friend',
        setFlag: ['friend', 'theo'],
        then: [
          note('Neighbour on the hill. Brings biscuits, climbs badly, stays for the boats.'),
          say('theo', "That's the best entry in the whole book. I'm underlining it."),
        ],
      },
      {
        label: 'Write back as something more',
        setFlag: ['sweetheart', 'theo'],
        then: [
          n('You write two words and fold the page twice.'),
          n('That night, from the glasshouse, you see a lamp in the lighthouse window go off and on again, twice. It is the first signal that tower has sent in thirty years.'),
        ],
      },
    ),
  ]),

  scene('k-the-empty-lamp-room', 'The Empty Lamp Room', 'night', [
    n('You climb to the lamp room alone the evening after the storm log.'),
    n('The iron frame in the middle of the floor looks different now that you know what it is. Not a lamp housing. A bed.'),
    n('There is still soil in the corners, dried to dust. You press a fingertip into it.'),
    n("Theo comes up behind you with two mugs and doesn't say anything for a while."),
    say('theo', 'My father used to talk to it. I thought he was talking to himself. I thought he was lonely.'),
    say('theo', "He wasn't lonely. He was talking to her."),
    n("He sets a mug on the edge of the planter, the way you'd set one down for a guest."),
    say('theo', "I'm going to clean the frame. Oil the bolts. In case."),
    say('you', 'In case of what?'),
    say('theo', "I've kept a lighthouse with no light for thirty years. I'm allowed one \"in case.\""),
  ]),
];
