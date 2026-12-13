# Chess 2

A chess sequel in one HTML file: open `index.html` in a browser. No build step.

Normal chess (castling, en passant, auto-queen promotion) plus two rules:

- **Veterans.** Any non-king piece that captures becomes a veteran (★). It keeps its normal moves
  and can also step one square in any direction, capturing that way too.
- **The hill.** If your king starts your turn on d4, e4, d5 or e5 and is not in check, you win.

Checkmate wins, stalemate draws, and the game is drawn after 100 moves each.
Play against the computer (Easy / Normal / Hard: alpha-beta search to depth 1 / 2 / 3 with a
capture search) as either colour, or two players on one screen.
