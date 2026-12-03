import type { Scene } from '../../core/types';
import { choice, friendOf, n, note, opt, say, scene, sweet } from './dsl';

// After the letter: once you have answered someone's Correspondence, two more
// scenes of theirs play in their season, one Year apart. Lines marked sweet()
// are for their sweetheart, friendOf() for everyone else. Plus one new Gilded
// keepsake each, in the envelopes from the Endless Years.

export const AFTER_SCENES: Scene[] = [
  // ---------------------------------------------------------------- Dilly
  scene('after1-dilly', 'Gone to Town', 'dawn', [
    n('For the first time in eleven years the Post Office has a sign in the window: CLOSED, GONE TO TOWN, BACK TOMORROW, DO NOT PANIC.'),
    n('Dilly is on the seven o\'clock ferry with a cake tin on her knees and her best scarf on, sitting very upright, like someone attending her own trial.'),
    say('dilly', 'Margot said come for lunch. Just like that. As if people do that.'),
    say('you', 'People do do that.'),
    say('dilly', 'Other people.'),
    n("She holds your hand from the harbor mouth to the city pier and doesn't seem to notice she's doing it. You notice.", sweet('dilly')),
    n('She makes you hold the cake tin, then takes it back, then hands it over again, about once a mile.', friendOf('dilly')),
    n('Margot is waiting on the pier: the same quick hands, the same freckles, a Lamp Lily in a pot under her arm.'),
    say('margot', 'I grew it from one of yours. Dilly sent me a cutting in an envelope. Second class.'),
    say('dilly', "First class is for people who aren't family."),
    n('The two of them stand on the pier and laugh until a gull steals a stranger\'s sandwich, which only makes them laugh harder.'),
  ]),

  scene('after2-dilly', 'Fairweather & Fairweather', 'dusk', [
    n('There is a new sign above the Post Office door, the paint still wet: FAIRWEATHER & FAIRWEATHER.'),
    say('dilly', "Margot's coming home. For good. She says the city's too quiet, which is the silliest thing anyone has ever said about a city."),
    n('Inside, the drawer of unsent letters is empty. The letters sit in a bundle on the counter, every one addressed and stamped.'),
    say('dilly', "I'm giving her all thirty-one. She can read them on the ferry and be cross with me in person."),
    say('dilly', "It's a good thing, being cross with someone in person. I didn't know that until this year."),
    say('dilly', "There's room for a third name on that sign one day, no rush. I'm a patient woman. That's a lie, but I'm trying.", sweet('dilly')),
    say('dilly', "You'll still come by every morning? Good. Somebody has to tell me the gossip I already know.", friendOf('dilly')),
    n("She sets a Lamp Lily from your glasshouse in the window, in her mother's old spot, and the ferry sounds twice on its way past."),
  ]),

  // ---------------------------------------------------------------- Ansel
  scene('after1-ansel', 'The Long Table', 'noon', [
    n("The losers' table has outgrown the bakery. This summer it runs along the harbor wall: trestles end to end, every chair in Wickhaven, three towns' worth of growers who didn't win."),
    say('ansel', "Saltmarsh brought smoked eel. Gull's Reach brought a crate of gulls' eggs, which I have decided not to ask about."),
    n('You knead the fourth batch of buns side by side with him at dawn, floury to the elbow.'),
    say('ansel', "Grandmother used to say a table's only as long as the people who'll sit at it. I think this one's long enough."),
    n("Reaching past you for the cardamom, he leaves a floury handprint on your sleeve. He doesn't apologise, and doesn't take his hand away.", sweet('ansel')),
    n('He hands you the honey brush like a knighthood. You are now officially second baker. It is a very important job.', friendOf('ansel')),
    n('At noon Augustin Ferro sits at the far end, eats four buns, and asks with enormous dignity for the recipe.'),
    say('ansel', "It's a family secret. Which means yes. Come round on Thursday."),
  ]),

  scene('after2-ansel', 'Seven Hives', 'dawn', [
    n('Cairn Head at dawn, and the row of white hives facing the sea has no gaps in it any more.'),
    say('ansel', "Seven hives! Grandmother never had more than six. Don't tell her; she'd be furious and delighted."),
    n('The night bees are working the clover. Ansel swears the honey glows now; he holds a jar up to the sunrise to prove it, and it nearly does.'),
    say('ansel', "I've named the newest queen after you. She's bossy and wonderful. It's a compliment."),
    say('ansel', "I'm going to ask you something, and it isn't about bees, and afterwards I'm going to need to sit down.", sweet('ansel')),
    n('He asks. You answer. He sits down in the clover, which is full of bees, and does not care in the least.', sweet('ansel')),
    say('ansel', 'Thursday people, forever. It\'s in writing now. I wrote it on the hive.', friendOf('ansel')),
    n('He did. In chalk, under your name, with a small drawing of a bun.', friendOf('ansel')),
  ]),

  // ---------------------------------------------------------------- Juniper
  scene('after1-juniper', 'The Gate Left Open', 'dusk', [
    n("Juniper's fence row glitters violet all along the path, and she has started leaving the gate open."),
    say('juniper', 'People walk past to look at it. I let them. Wren would fall over.'),
    n("She is teaching the Brannigans' youngest how to stake Starthistle. Patiently. With her gloves off."),
    say('juniper', "Not too tight. It has to be allowed to lean a little, or it grows stiff and snaps. Like some people."),
    n('She glances at you as she says it, then very firmly back at the child.'),
    n('When the child runs home she takes your hand, bare, and keeps it all the way down the row, checking every stake with the other.', sweet('juniper')),
    say('juniper', "You're the best rival I've had. Wren never let me win anything. You beat me fairly, which is worse, and better.", friendOf('juniper')),
    n('At the end of the row she has planted one new Starthistle, slightly out of line, on purpose.'),
    say('juniper', "That one's yours. It's crooked. I'm practising."),
  ]),

  scene('after2-juniper', 'The Twig', 'dawn', [
    n('Juniper knocks on your door at five in the morning, which is late for her, holding a jam jar in both hands.'),
    say('juniper', "Don't say anything. Just look."),
    n("It's her twig: dead for twelve years, grey and straight as a soldier. Near the top, no bigger than a fingernail, there is a leaf, glowing like a coal."),
    say('juniper', "I left it on the lamp-room sill. Theo's idea. One night beside the Rose, just to see."),
    say('juniper', 'She was right to trust me with it. It was waiting. It was only waiting for company.'),
    n('She sets the jar on your windowsill beside your own, and then she cries, which she has never done in front of anyone, and lets you hold her.', sweet('juniper')),
    say('juniper', "They should sit together. Like rivals. Good ones.", friendOf('juniper')),
    n('By morning both jars are glowing on the sill, side by side.'),
  ]),

  // ---------------------------------------------------------------- Theo
  scene('after1-theo', 'A Night Off', 'night', [
    n("The Rose keeps the light now. It needs no winding, no trimming, no keeper awake at three in the morning. Theo has not taken this well."),
    say('theo', 'I sat in the lamp room until midnight with nothing to do. Then I polished the brass. Then I polished it again.'),
    say('you', 'Take a night off.'),
    say('theo', "I don't know how. I've never had one. I wouldn't know where to put my hands."),
    n('So you take him up the hill behind the glasshouse with two thermoses and a blanket, and you lie on the frosty grass and look up.'),
    say('theo', "That's Orion, and the Plough. My father taught me from the gallery. I haven't looked up without a reason in thirty years."),
    n('Somewhere around the Pleiades he stops naming stars and holds your hand instead, relaxing one finger at a time.', sweet('theo')),
    n('He names every star he knows, which is all of them, and falls asleep halfway through a constellation. You keep watch. Somebody should.', friendOf('theo')),
    n('Below you the lighthouse sweeps the dark harbor, steady, keeping itself.'),
  ]),

  scene('after2-theo', 'Volume Two', 'dusk', [
    n("Theo's new logbook is full. He brings it down the hill in daylight, holding it like a bird."),
    say('theo', "The old one was thirty years of 'no light'. This one took a year."),
    n('You turn the pages. Weather, boats, light: lit. And in the margins, in smaller writing, other things.'),
    note('Grower came up at dusk. Brought soup. Laughed on stair 140; I lost count.'),
    note('Wren and Juniper argued about vents for two hours. Both wrong. Did not say so.'),
    say('theo', 'I started writing down the good things. It seemed unfair to keep only the storms.'),
    say('theo', "Will you write the first line of the next one? It should be in your hand. All of it should, really, but I'll settle for a line.", sweet('theo')),
    say('theo', "Write the first line of the next one. You're in most of this one. It seems only right.", friendOf('theo')),
    choice(
      opt('Write the weather', note('Clear. Wind light. Light: lit. Keeper: happy.')),
      opt('Write something for him', note('Volume two, night one. The keeper is loved. Log it.')),
    ),
    n('He reads it, closes the book very carefully, and carries it back up two hundred and eleven stairs without counting once.'),
  ]),

  // ------------------------------------------------- Endless keepsakes (Gilded, 8–14 lines)
  scene('k-two-short-blasts', 'Two Short Blasts', 'night', [
    n('Dilly sits on the sea wall after closing with her shoes off, waiting for the last ferry.'),
    say('dilly', "Listen. Here it comes. Every night since the lily went in the window."),
    n('Out in the dark the ferry sounds as it passes the Post Office: two short blasts, a pause, and one long.'),
    say('dilly', "Two short is 'I see you'. The long one's the captain's own idea. He says it means 'goodnight, postmistress'."),
    say('dilly', 'Mum used to get that, every night. I used to think it was the most romantic thing in the world. I still do.'),
    n('She leans her head on your shoulder, and when the long blast comes she says "goodnight" back to the sea, very quietly.', sweet('dilly')),
    n('She bumps your shoulder with hers, and when the long blast comes she waves at the ferry with both arms, like a girl.', friendOf('dilly')),
    n('You walk her home along the wall. The lily in the window watches you go.'),
  ]),

  scene('k-glowing-honey', 'Glowing Honey', 'dawn', [
    n('Every Thursday now there is a jar on your windowsill before you wake: honey from Cairn Head, with a paper lid and a bun drawn on it.'),
    n('This morning it is glowing. Faintly, like a lamp turned all the way down.'),
    say('ansel', "It's the night bees. They've been working the flowers in your glasshouse. I think they've got some of your light in them."),
    say('ansel', "I tested it on toast. It's the best thing I've ever eaten. I may cry about it later; I'm pacing myself."),
    say('ansel', 'The first jar of every harvest is yours. Grandmother kept the first jar for whoever she loved best. I looked it up in her book.', sweet('ansel')),
    say('ansel', "The first jar of every harvest is yours. That's the rule now. I made it up this morning, but it's a rule.", friendOf('ansel')),
    n('He leaves before you can say anything, whistling, with flour on the back of his coat.'),
    n('You eat it on toast on the step, watching the bees go up the hill, and it is exactly as good as he said.'),
  ]),

  scene('k-gloves-off', 'Gloves Off', 'dusk', [
    n('Juniper is grafting in her glasshouse when you arrive. Her gloves are on the bench, folded, nowhere near her hands.'),
    say('juniper', "You can't feel a graft through leather. Wren told me that when I was nineteen. I didn't listen for twelve years."),
    n('She shows you: the slant cut, the matching cut, the bind. Her hands are quick and scarred and very sure.'),
    say('juniper', "Your turn. No, closer. You're holding it like it'll bite."),
    n("She puts her hands over yours to guide the knife, and then doesn't move them, even after the graft is bound.", sweet('juniper')),
    n('She guides your hands through it once, then makes you do it alone four more times, and the fifth one takes.', friendOf('juniper')),
    say('juniper', 'There. Now it will grow into one plant, and nobody will ever be able to tell where the join was.'),
    n('She picks up her gloves, looks at them, and puts them in the drawer with the second-place ribbons.'),
  ]),

  scene('k-lamp-room-lunch', 'Lamp-Room Lunch', 'noon', [
    n('Theo eats lunch in the lamp room now, in daylight, which a year ago would have been unthinkable.'),
    n("The Rose keeps the room as warm as a summer afternoon. He's put a folding table by the glass and two chairs, which is one more than he used to own."),
    say('theo', 'Soup. I made it myself. I followed the recipe exactly, which my father said was a sign of a man with no imagination.'),
    say('theo', "It's very good soup."),
    n('You eat looking out over the whole coast, Saltmarsh to Port Ember, the sea glittering all the way to the edge.'),
    say('theo', 'I used to think this room was the loneliest place in the world. It turns out it only needed a second chair.', sweet('theo')),
    say('theo', "It turns out lunch is better with company. I'm putting that in the log as a finding.", friendOf('theo')),
    n('Below, a fishing boat dips its flag to the lighthouse. Theo stands and raises his spoon back, very seriously.'),
  ]),
];
