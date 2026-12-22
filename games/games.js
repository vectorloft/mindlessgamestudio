// Every game on the site, in the order they appear.
//
// To add a game:
//   1. Put it in its own folder here, like games/newgame/ with an index.html inside.
//   2. Put its cover picture in assets/ (about 1400 x 1344, with a flat background colour).
//   3. Copy the block below, change the words, and set `color` to the cover's background.
window.GAMES = [
  {
    folder: 'buggedout',
    title: 'Buggin Out!',
    line: 'Squish the bugs. Save the snack.',
    about: 'Drag your ice cream out of reach while you tap ants, flies and one very annoyed queen. Ten levels, two bosses, and a ladybug you should try not to squish.',
    cover: 'assets/buggedout.webp',
    coverText: 'An ice cream with a bite taken out, surrounded by paper bugs',
    color: '#58B368', // the card
    ink: '#14301B',   // text on the card
    button: '#EE2D55',
    buttonInk: '#FFFFFF',
    tip: 'Best on a phone. To keep it there, open it in Safari, tap Share, then Add to Home Screen.'
  }
];
