# Smaller on the Inside

A point-and-click escape room in one web page.

You answered a very small advertisement: *Apprentice wanted. Small hands. Big imagination.* Now you
are waking up on the rug of Hester Thimble's workshop. The door is shut, the fire is lit, and on the
workbench sits a perfect model of the room you are standing in. It has a model on its own workbench,
and that one has a model too.

The model is not just a likeness. Whatever you do to the model happens to your room.

## Play

Open `index.html` in a browser. There is nothing to build or install, and it works straight from
the file system. The fonts come from Google Fonts when you are online and fall back to system fonts
when you are not.

- **Look and take:** click anything in the room.
- **Use an item:** click it in the tray to hold it, then click where to use it.
- **Inspect an item:** while holding it, click it again in the tray.
- **Combine items:** while holding one, click another in the tray.
- **The model:** click it on the workbench to lift it. Turn it on its turntable with the arrow
  buttons, a swipe, or the ← → keys. Your room turns with it.
- **Hints:** press the Hint button (or **H**). Each press gives a plainer hint for what to do next.
- **Keyboard:** **Tab** moves between the things you can click, **Enter** or **Space** uses one,
  **Esc** closes things and **M** mutes.
- Progress saves in your browser.

On a phone held upright, the room is wider than the screen: swipe or use the side arrows to look around.

## How it is made

There are no image or audio files. Everything is drawn and heard from code:

| File | What it does |
| --- | --- |
| `index.html` | The page: layout, styles and the scripts. |
| `js/engine.js` | The rules. Pure functions over a plain JSON state with no DOM access. `act(state, action)` returns the new state, the message to show and the effects to play. The page and the tests both run it. |
| `js/art.js` | Every picture, built as SVG strings from a small one-point perspective projection. The room draws the model on the bench, the model's glass front draws the room again, and so on until the copy is a few pixels across. The title and ending zoom through that recursion forever. |
| `js/sound.js` | Every sound, synthesised with WebAudio, including the crackling fire. |
| `js/main.js` | The interface: input, the 3D model (CSS 3D transforms), the close-ups, the endless zooms and saving. |
| `test/engine.test.js` | Node tests for the rules: the walkthrough escapes, the model's rules hold, every hotspot answers with every item, hints get plainer, and 3,000 random playthroughs never reach a state that can no longer be won. |

Run the tests with Node 18 or later:

```bash
node --test escape-room/test/*.test.js   # or: npm run test:escape
```

## Walkthrough

<details>
<summary>Full solution (spoilers)</summary>

1. Read the note on the workbench. Take the needle from the pincushion.
2. Lift the model and turn it twice, so its back faces you. Open the tiny shutters: your own window
   opens.
3. Take the tiny book from the model's roof and post it through the model's mail slot. Pick up the
   full-size book that lands on your doormat, and read it.
4. Open the toy chest and take the tiny fish. Post it through the mail slot. Mr. Pins leaves the
   sewing basket for the fish on your doormat. Search the basket for a thimble and a spool of thread.
5. Turn the model so its left side faces you. Open the porthole and push the tiny wardrobe with
   the needle. Your wardrobe slides along the wall. Take the magnet from the gap behind it.
6. Turn the model to the front and look out of your window. The giant clock outside has symbols
   beside IV, IX, II and VII. Set the wardrobe's dials to IV (thimble), IX (needle), II (spool) and
   VII (scissors). Take the iron key from the coat inside.
7. Fill the thimble from the teacup and pour it down the model's chimney. The fire goes out.
8. Tie the thread to the magnet. Lay the iron key on your cold grate, then lower the magnet down
   the model's chimney. Up comes a tiny key.
9. Use the tiny key on the model's padlock. Your own padlock falls. Open the shop door.

</details>
