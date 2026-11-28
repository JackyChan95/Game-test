// What you see when you tap the twig in the jam jar. The first matching group
// wins; lines inside a group rotate.

export interface TwigLines {
  /** Applies when the highest chapter played is at least this. */
  minChapter?: number;
  /** Applies at this Lamp Rose stage or later. */
  minStage?: number;
  lines: string[];
}

export const TWIG: TwigLines[] = [
  {
    minStage: 3,
    lines: [
      'The Lamp Rose fills the corner. The jar has long since been replaced by the iron planter; the jar sits beside it anyway.',
      'It is warm to stand near, like a kitchen with the oven on.',
      'Every petal is a slightly different colour, if you look long enough.',
    ],
  },
  {
    minStage: 2,
    lines: [
      'A bud, closed tight. When you hold your hand near it, it is warmer than your hand.',
      'The bud has turned a little toward the door, the way a dog waits for someone coming home.',
    ],
  },
  {
    minStage: 1,
    lines: [
      'One leaf. It glows like the last coal in a grate.',
      'The leaf has opened a little more since this morning.',
      'Juniper has been by to look at it. The jar has been moved a quarter-turn, very precisely.',
    ],
  },
  {
    minChapter: 9,
    lines: [
      'The twig is still bare, but now you know what it is waiting for.',
      'Remembered warmth. The windowsill has never looked so full.',
    ],
  },
  {
    minChapter: 6,
    lines: [
      'There are two jars in Wickhaven with twigs in them. One of them is still trying.',
      'The twig is grey and dry and you do not throw it out.',
    ],
  },
  {
    minChapter: 3,
    lines: [
      'A bare twig in a jam jar. From the lighthouse you could see this corner of the glasshouse, if you knew where to look.',
      'Still bare. The water in the jar is fresh; you did not change it.',
    ],
  },
  {
    lines: [
      'A bare twig in a jam jar. The note said not to throw it out.',
      'It does not look like much. It does not look like it is trying to.',
      'The label on the jar says GOOSEBERRY, crossed out, and then nothing.',
    ],
  },
];
