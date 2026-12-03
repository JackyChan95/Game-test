import type { Scene } from '../../core/types';
import { n, note, say, scene, sweet } from './dsl';

// Act IV — The Coastal League (Endless). Every harbor on the coast had a lamp
// like Wickhaven's, and the same storm put them all out. The Rose, lit in the
// lighthouse since Chapter 12, can spare cuttings now.

export const ACT4_SCENES: Scene[] = [
  scene('ch13', 'Letters from the Coast', 'dawn', [
    n('The first spring after the Rose was lit, the post comes up the hill in a sack instead of a satchel.'),
    say('dilly', "Three letters from three towns, all addressed to the Lamp Rose, care of you. I didn't open them; I held them up to the light, professionally."),
    n("Saltmarsh, Gull's Reach, Port Ember: three postmarks from up and down the coast, and three letters that say nearly the same thing."),
    note('We saw your light from forty miles out. We had one once. Ours went out the same night yours did. — N. Carrow, Saltmarsh'),
    n('Wren reads them at your kitchen table with her glasses pushed up on her forehead, which is where she keeps them.'),
    say('wren', 'Every harbor on this coast had a lamp like ours, and the same storm took them all. I went looking for cuttings, years ago. There were none left.'),
    say('wren', 'There are now.'),
    say('wren', "The Coastal League has asked Wickhaven to join. Their growers are good. They've had thirty years of nothing to do but grow in the dark."),
    n("Juniper is in the doorway, pretending she wasn't listening."),
    say('juniper', "Then we'd better win something. Beat a grower at their best and they'll listen. That's how growers are."),
    say('wren', 'And once they listen, we give them a cutting.'),
    n('Three growers, three towns, three dark lamps. Up in the lighthouse the Rose burns on, steady, as if it already knows the way.'),
  ]),

  scene('ch14', 'The Marsh Light', 'dusk', [
    n('Nell Carrow finds you on the harbor wall after the counting, her boots still wet from the marsh.'),
    say('saltmarsh', "You beat me fair. I've come to say so, and to ask a thing I've no right to ask."),
    say('saltmarsh', "There's a tower in Saltmarsh, St. Brannoc's. It lit the eel boats home through the reeds for two hundred years, until the storm."),
    n('You take the ferry down the coast with a cutting of the Rose wrapped in wet moss. Theo comes too, because it is a lamp, and he cannot help himself.'),
    n('The tower is small and leaning and full of swallows. At the top is an iron frame the size of a bathtub, rusted dark.'),
    say('theo', 'Same as ours. Same maker, I would bet. Same storm.'),
    n('You set the cutting in the frame. Nell packs the old marsh earth around it with her bare hands, as gently as tucking in a child.'),
    n('Nothing happens for a long time. Then, around midnight, a small warm light, no bigger than a candle.'),
    say('saltmarsh', "That's enough for the eel boats. That's more than enough."),
    n('On the ferry home you can see it behind you, one small light in the reeds, and far ahead, your own.'),
  ]),

  scene('ch15', 'The Cliff Light', 'noon', [
    n("Wynn Talbot comes down the cliff path at Gull's Reach on a rope, which is how everyone in Gull's Reach comes down anything."),
    say('gullsreach', "You beat me. The gulls saw. I'll never hear the end of it."),
    say('gullsreach', 'So come up and see our lamp. Or where it was. Bring a rope.'),
    n("The Cliff Light stood on the headland until the storm brought half the cliff down with it. What's left of the stair hangs over the sea like a broken necklace."),
    say('juniper', 'This is a terrible idea.'),
    n('Juniper climbs it anyway, gloves on, right behind you, saying "terrible idea" at every step.'),
    n('The iron frame is still there, wedged in the rock and full of sea pinks that have glowed faintly for thirty years on nothing but spray.'),
    say('gullsreach', 'We always thought the thrift was the light. Turns out the thrift was waiting.'),
    n('You plant the cutting among the sea pinks. By dusk the whole headland glows pink and gold, and the gulls go silent for the first time in living memory.'),
    say('juniper', "Fine. It was a good idea. Don't tell anyone I said so."),
  ]),

  scene('ch16', 'The Foundry Light', 'night', [
    n('Augustin Ferro takes defeat the way some people take a cold bath: loudly at first, then with great dignity.'),
    say('portember', 'Extraordinary. Unforgivable. Come to Port Ember, I insist; the foundry has something to show you.'),
    n('The old foundry is enormous and silent, its furnaces cold for thirty years. His conservatory fills one warm corner of it, lush as a kitchen garden.'),
    say('portember', 'The ore boats steered by the light on our chimney. When it went out, the boats went to other ports, and the work went with them, and then the people.'),
    n('Ansel has come along with a basket "in case there is no food." There is none, so he feeds the whole conservatory.'),
    n('The climb is two hundred iron rungs up the inside of the chimney, in the dark, with Augustin counting in a voice that booms all the way down.'),
    n('At the top, under the stars, the iron frame. You set the cutting, and Augustin lays his palm flat on the cold brick and leaves it there.'),
    n("The light comes up slowly, ember-red and then gold. Down in the harbor someone starts ringing a ship's bell, and then everyone does."),
    say('portember', 'Thirty years I kept this place warm for nothing. It was not for nothing.'),
    say('ansel', 'There is cake. I brought cake. Everyone come down, there is cake!'),
  ]),

  scene('ch17', 'Every Light on the Coast', 'night', [
    n('The Lantern Fair, and the harbor wall is longer this year: lanterns from Saltmarsh, Gull\'s Reach and Port Ember all the way down the stones.'),
    n('When the counting is done, the bowl in front of your lantern is the fullest on the wall.'),
    say('portember', 'Magnificent, more magnificent than mine. I can say that now. It hardly hurts.'),
    say('gullsreach', "The gulls want a recount. I've told them no."),
    say('saltmarsh', 'Well grown. Same as ever.'),
    n('Theo takes you up two hundred and eleven stairs, counting, and out onto the gallery beside the Rose.'),
    n('From up there you can see them, one after another down the coast in the dark: a candle in the reeds, a pink glow on the headland, an ember on a chimney.'),
    say('wren', 'I spent thirty years looking for a way to do this alone. You did it with everyone, which is the better way. I keep having to learn it.'),
    note("Clear. Wind light. Lights: Wickhaven, Saltmarsh, Gull's Reach, Port Ember. All lit. — T.A."),
    say('dilly', "I'm writing to every one of those lights. Professionally. And then one more letter, to you, not professionally at all.", sweet('dilly')),
    say('ansel', "I baked a cake shaped like the coast. It's mostly crumbs now, but they're cheerful crumbs. Come and have some with me.", sweet('ansel')),
    say('juniper', "You won again. I've stopped minding, mostly. Come here.", sweet('juniper')),
    say('theo', "I'm logging it. All of it. Then I'm putting the pencil down and standing here with you until it gets light.", sweet('theo')),
    n('Down the hill the glasshouse glows so brightly that every house in Wickhaven casts a shadow toward the sea.'),
  ]),

  // Postmarked: the coast writes back (Chapter 17's reward).
  scene('k-every-light-on-the-coast', 'Every Light on the Coast', 'night', [
    n('Dilly brings three postcards tied with string, from three towns, all arriving on the same ferry.'),
    say('dilly', "They planned it; I could tell from the postmarks. I didn't read them. I read them a little."),
    note('Eel boats home by the Marsh Light every night now. The reeds have never looked better. Come for supper. — Nell'),
    note("The gulls have forgiven you. I haven't. Come climbing in the spring. — Wynn, Gull's Reach"),
    note('Port Ember has work again, and noise, and a fig tree that will not stop fruiting. Our chimney thanks you. I thank you. — A. Ferro'),
    n('On the back of each, someone has drawn the same thing: a little lamp, lit, and a line of lamps beside it going off the edge of the card.'),
    say('wren', 'Prop them by the ad. They belong together.'),
    n('You do. The windowsill is getting crowded, which is the point.'),
  ]),
];
