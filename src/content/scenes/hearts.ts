import type { Scene } from '../../core/types';
import { choice, n, note, opt, say, scene } from './dsl';

// Each person's own story with their plant. "Plant" scenes play once you grow
// enough of it: why it matters to them. "Struggle" scenes open their hard
// season in Year 2 (their plant dims until you help), and "mend" scenes close
// it. A struggle must read well before or after any of their keepsake scenes,
// since envelopes arrive in any order.

const almanacMargin = note("When a friend is low, the plant that's theirs goes low with them. The glasshouse remembers people. Go and sit with them. — W.A.");

export const HEART_SCENES: Scene[] = [
  // ---------------------------------------------------------------- Dilly · Spring · Lamp Lily
  scene('plant-dilly', 'The Lamp in the Window', 'dusk', [
    n('Dilly comes up the hill with the evening post and stops dead in the doorway.'),
    n('Your Lamp Lilies have opened all at once: a row of small, steady flames, each one leaning toward the harbor.'),
    say('dilly', "Oh. You've got them going."),
    n('She puts the satchel down, which she never does in the middle of a round.'),
    say('dilly', 'Mum kept one in the Post Office window. Every night, in the fog, so the ferry could find the letters.'),
    say('dilly', 'My sister and I took turns watering it. She drowned it, I starved it. It lived anyway, out of spite.'),
    say('you', 'What happened to it?'),
    say('dilly', "Mum went, and neither of us could keep it going, and Margot left for the city that same spring. The window's been dark since."),
    say('dilly', "The ferry has radar now. That isn't the point."),
    n('She touches one petal with the back of her finger, the way you would check a sleeping child for a fever.'),
    say('dilly', "I can see your lilies from the counter, you know. Not that I look. Constantly."),
  ]),

  scene('struggle-dilly', 'Fog on the Coast Road', 'dusk', [
    n("The spring fog comes in thick off the harbor, and for the first time since you arrived, the post doesn't come up the hill."),
    n("You find Dilly in the flat above the Post Office with her wrist strapped and her foot up on a cushion, furious."),
    say('dilly', "Went into the ditch at the bend by Cairn Head. Couldn't see my own handlebars."),
    say('dilly', 'Two weeks off the bicycle, the doctor says. Two weeks! Wickhaven will forget how to read.'),
    n('The satchel sits by the door, fat with undelivered letters. She keeps looking at it, then looking away.'),
    say('dilly', "The post goes out, whatever the weather. That was Mum's rule, and I can't even lift the bag."),
    n('When you get home, your Lamp Lilies have closed up small and dim, like lamps turned down for the night.'),
    n("In the margin of Wren's almanac, beside the lilies, there's a line you never noticed before."),
    almanacMargin,
  ]),

  scene('mend-dilly', 'The Round', 'dawn', [
    n("At seven the next morning you're on Dilly's doorstep with a wheelbarrow, a flask of tea and a pot of Lamp Lilies."),
    say('dilly', "What's the wheelbarrow for?"),
    say('you', 'You. And the post. You navigate; I push.'),
    n('So the post goes out: you pushing, Dilly riding in the barrow with the satchel on her knees, calling out names like a ship\'s pilot.'),
    say('dilly', "Orme, left. Brannigans, both doors, they're not speaking this week. Kettering, mind the goose."),
    n('The whole town comes out to watch, and Mrs. Orme gives you a scone. The goose is not minded, and bites you.'),
    n('At dusk you set the lily in the Post Office window, in the very spot where her mother\'s used to stand.'),
    say('dilly', 'There. Now the ferry can find us.'),
    n("That night the ferry comes in through the fog and sounds its horn twice as it passes the window. It has never done that before."),
    say('dilly', "Showing off. Typical ferry."),
    n('She is crying a bit and pretending not to. Up the hill, your own lilies open wide and bright, brighter than they have ever been.'),
  ]),

  // ---------------------------------------------------------------- Ansel · Summer · Moonmelon
  scene('plant-ansel', 'Night Bees', 'night', [
    n('Near midnight there is a soft knock on the glass. Ansel, holding a lantern and a hive frame wrapped in a tea towel.'),
    say('ansel', "Sorry. Your Moonmelons are flowering. I could see them from the bakery roof."),
    n('He sets the frame down among the vines. A handful of bees climb out, sleepy and gold, and go straight to the pale flowers.'),
    say('ansel', "Moonmelons only open at night. Everybody else's bees are asleep by then. Mine aren't."),
    say('ansel', 'My grandmother bred them that way. Night bees. She said a baker keeps the moon\'s hours anyway, so the bees might as well.'),
    say('you', 'So every Moonmelon in Wickhaven…'),
    say('ansel', "Is half mine, technically. I don't charge. I take it in jam."),
    n('You sit on the step together and watch the bees work the flowers by the light of the flowers themselves.'),
    say('ansel', "They like your glasshouse. They won't go near Juniper's; they find all that tidiness stressful."),
  ]),

  scene('struggle-ansel', 'The Quiet Hive', 'noon', [
    n("The bakery doesn't open on Tuesday. Or on Wednesday."),
    n('You find Ansel on the headland at Cairn Head, sitting in the long grass beside his hives, still in his apron.'),
    say('ansel', "Hive one's lost her queen. My grandmother's line, the oldest hive. Listen."),
    n('He lifts the lid. Where there should be a low gold hum, there is almost nothing: a few slow bees, walking in circles.'),
    say('ansel', "Sixty years she kept them going. I've had them nine, and it's me that loses them."),
    n('He starts a joke about cake and doesn\'t finish it, which is how you know.'),
    n('That night your Moonmelons open their pale flowers in the dark, and nothing comes. By morning they have closed again, unvisited.'),
    n("In the margin of Wren's almanac, beside the melons, there's a line you never noticed before."),
    almanacMargin,
  ]),

  scene('mend-ansel', 'A Frame of Eggs', 'night', [
    n('You climb to Cairn Head at dusk with a lantern and a basket of Moonmelon flowers, still open, still glowing.'),
    say('you', 'Your grandmother bred night bees. What did she do when a queen failed?'),
    n('Ansel looks at the flowers for a long moment.'),
    say('ansel', "She'd give the quiet hive a frame of eggs from a strong one. They raise their own queen, if they're warm, and fed, and left in peace."),
    say('ansel', "Warm and fed. That's the hard part, up here, with the wind."),
    n('So the two of you carry hive one down the hill between you, very slowly, and set it among your Moonmelon vines.'),
    n('For nine nights Ansel sleeps on an upturned crate beside it. You bring him buns. He critiques them.'),
    n('On the tenth night there is a new sound: one high, thin note, like a kettle just beginning.'),
    say('ansel', "That's her. That's a queen. There's a queen in your glasshouse."),
    n('By morning every Moonmelon on the vine has set, round and pale and glowing, and Ansel is asleep on the crate with a bee on his nose.'),
  ]),

  // ---------------------------------------------------------------- Juniper · Autumn · Starthistle
  scene('plant-juniper', "Wren's Row", 'dusk', [
    n('Your first Starthistles open at dusk: small violet stars that glitter as if someone dusted them with frost.'),
    n("Juniper stops on the path. She doesn't come in. She looks for a long time."),
    say('juniper', "Your soil's too wet. They'll glitter anyway; they're forgiving, unlike some."),
    say('you', 'You grow them too. The row along your fence.'),
    say('juniper', "Wren gave me a cutting the week I started. My first plant. Before the twig, before anything."),
    say('juniper', 'She said Starthistle grows best for people who are hard on themselves. It soaks up the worrying and turns it into light.'),
    say('juniper', 'I have a great deal of light along my fence.'),
    n('She takes off one glove, touches a leaf, and puts the glove back on so quickly you almost miss it.'),
    say('juniper', 'Thin them by half. They like elbow room. So do I.'),
  ]),

  scene('struggle-juniper', 'After the Gale', 'dawn', [
    n("The morning after the autumn gale, Juniper's fence is down and her Starthistle row is pressed flat into the mud."),
    n('She is out there at first light in her gloves, lifting every plant, checking every root, laying the dead ones in a straight line on the path.'),
    say('juniper', "Don't. I've got it."),
    say('you', 'Juniper, there must be forty of them.'),
    say('juniper', 'Forty-three. Thirty-one dead, and twelve that might come back.'),
    say('juniper', "I should have staked them. I always stake them, and this year I didn't."),
    say('juniper', "Wren's row, every plant grown from her first cutting. And the Harvest Show is in — never mind. I've got it."),
    n("She doesn't look up again. You go home. Your own Starthistles have dulled overnight, like stars behind cloud."),
    n("In the margin of Wren's almanac, beside the thistles, there's a line you never noticed before."),
    almanacMargin,
  ]),

  scene('mend-juniper', 'Twelve and Thirty-One', 'dusk', [
    n('You walk back down the hill with a box of your own Starthistles and two pairs of gloves.'),
    say('juniper', "I said I've got it."),
    say('you', 'I know. I brought gloves anyway.'),
    n('She looks at the gloves for a long moment. Then she moves over, exactly six inches, to make room.'),
    n('You replant the fence row together until the light goes: her twelve survivors, and thirty-one of yours, in a line so straight it nearly hums.'),
    say('juniper', 'Your spacing is wrong.'),
    say('you', "It's your spacing. I measured."),
    say('juniper', '…Then it\'s right.'),
    n('When it\'s done she takes off one glove and holds out her bare hand to shake yours. Her fingers are freezing.'),
    say('juniper', "Thank you. I don't say that. Don't get used to it."),
    n('That night both rows glitter, hers and yours, violet and green, like Starthistle when it is happy.'),
  ]),

  // ---------------------------------------------------------------- Theo · Winter · Tidepool Orchid
  scene('plant-theo', 'A Hundred and Six', 'night', [
    n('The day your first Tidepool Orchids open, Theo comes down from the lighthouse in daylight, which he never does.'),
    n('He stands among them in his coat with his hat in his hands, breathing slowly, the way people do by the sea.'),
    say('theo', 'My father grew these in the lamp room. On the salt air, he said. Nothing else would grow up there.'),
    say('theo', 'The night the lamp went out, the glass went too. Everything up there was lost but one. I carried it down the stairs in my arms.'),
    say('theo', "It lives on the landing at a hundred and six. Thirty years. I say good night to it on the way up."),
    say('you', 'Does it say good night back?'),
    say('theo', "It opens a little when the weather's turning. That's how I knew about the fog, the night you came."),
    n('He touches one of yours very lightly, as if it might be his father\'s.'),
    say('theo', "They're happy here. Good. Somebody should grow them where people can see."),
  ]),

  scene('struggle-theo', 'The Longest Nights', 'night', [
    n('In the dark weeks before the Fair, the lamp at the top of the lighthouse burns all night, every night. Theo has stopped sleeping.'),
    n('When he brings the tea down he forgets to drink his. His log entries have gone short.'),
    note('Fog. Wind east. No light. — No light. — No light.'),
    say('theo', "The orchid on the stairs is dropping its flowers. One a night. I've been counting."),
    say('theo', "It's the last thing up there that was his. I don't know what I do if it goes."),
    n("He says it the way he says the weather: plainly, as if it's already written down and can't be helped."),
    n('Down the hill your Tidepool Orchids fold in on themselves, grey at the edges, like tide-pool things when the water goes out.'),
    n("In the margin of Wren's almanac, beside the orchids, there's a line you never noticed before."),
    almanacMargin,
  ]),

  scene('mend-theo', 'Down the Hill', 'dawn', [
    n('You climb the lighthouse at dusk with a lantern, a blanket and, for once, a thermos of your own.'),
    n('Theo is on the landing at a hundred and six, sitting on the iron stair beside a small, tired orchid in a cracked pot.'),
    say('you', "It's too cold for it up here. Bring it down to the glasshouse. Just for the winter."),
    say('theo', "It's never been down the hill. Thirty years."),
    say('you', 'Neither have you, much.'),
    n('He laughs, which surprises both of you.'),
    n('You carry it down together, two hundred and eleven stairs and then the hill, Theo counting out loud the whole way so neither of you has to talk.'),
    n('You set it among your orchids, in the warm, by the pane that faces the lighthouse.'),
    choice(
      opt('Stay up with him', n('You sit up together in two chairs, and somewhere after three he falls asleep mid-sentence about barometers.')),
      opt('Make him go to bed', say('theo', "I'm not leaving it. I'll sleep in the chair; I'll sleep, probably.")),
    ),
    n('By morning it has opened one new flower, teal and silver, and your whole row has opened with it.'),
    note('Clear. Wind light. Orchid recovering. Keeper slept four hours in a chair in a glasshouse, which is not regulation. — T.A.'),
  ]),
];
