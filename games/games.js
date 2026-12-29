// Every game on the site, in the order they appear.
//
// To add a game:
//   1. Put it in its own folder here, like games/newgame/ with an index.html inside.
//   2. Put its cover picture in assets/ (about 1400 x 1344, with a flat background colour).
//   3. Copy the block below, change the words, and set `color` to the cover's background.
//   4. Once it's on the App Store, add `store` with its link to show a Get it on iPhone button.
window.GAMES = [
  {
    folder: 'crumbbums',
    title: 'Crumb Bums',
    line: 'Squish the bugs. Save the snack.',
    about: 'Drag your cookie out of reach while you tap ants, flies and one very annoyed queen. Ten levels, two bosses, and a ladybug you should try not to squish.',
    cover: 'assets/crumbbums.webp',
    coverText: 'Crumb Bums on a big bitten cookie, surrounded by paper bugs',
    color: '#58B368', // the card
    ink: '#14301B',   // text on the card
    button: '#EE2D55',
    buttonInk: '#FFFFFF',
    store: 'https://apps.apple.com/app/id6850859938',
    tip: 'Best on a phone. To keep it there, open it in Safari, tap Share, then Add to Home Screen.'
  },
  {
    folder: 'tapwrap',
    title: 'Tap Wrap',
    line: 'The toys are making a run for it.',
    about: 'Tap each toy to wrap it, tape it and tie the bow before it reaches the pet door. Thirty-five levels, from the living room to a frozen pond, a very full bathtub and a space station where nothing stays put, five bosses who are too big for the door, and a cat who does not want to be a present.',
    cover: 'assets/tapwrap.webp',
    coverText: 'Tap Wrap on a big present with eyes peeking out, surrounded by runaway paper toys',
    color: '#D0334E',
    ink: '#FFFFFF',
    button: '#FFC526',
    buttonInk: '#2A1B4A',
    tip: 'Best on a phone. To keep it there, open it in Safari, tap Share, then Add to Home Screen.'
  },
  {
    folder: 'hugthegrumps',
    title: 'Hug the Grumps',
    line: 'Everybody needs a hug. Tap to give one.',
    about: 'Hug each grump until it cheers up, before it stomps your flowers. Then drag a big wobbly pile of them across a quilt, squeeze them until they bounce around a sweet shop, fling hugs into the sky with a slingshot, read minds at the funfair, join hands round a campfire, catch leaping grumps in a pile of leaves, and stack a wobbly tower of them up a castle. Forty-eight levels, hedgehogs you should time carefully, a king who needs a lot of hugs, and a book of 72 grumps to find, feed, bathe and put in hats.',
    cover: 'assets/hugthegrumps.webp',
    coverText: 'Hug the Grumps above a big blue grump smiling in a hug, surrounded by grumpy paper animals',
    color: '#5B3FC3',
    ink: '#FFFFFF',
    button: '#FFC526',
    buttonInk: '#2A1B4A',
    tip: 'Best on a phone. To keep it there, open it in Safari, tap Share, then Add to Home Screen.'
  },
  {
    folder: 'frenchiebandits',
    title: 'Frenchie Bandits',
    line: 'Boop the bandits. Save the socks and the snacks.',
    about: 'Masked Frenchies are raiding the washing line, the dinner table and the couch, and one is lifting a leg in the hallway. Boop them in time, then pull the sleepy ones into bed. Thirty levels, five stages, a case of the zoomies, one good dog you should leave alone, and a very large boss who will not budge.',
    cover: 'assets/frenchiebandits.webp',
    coverText: 'Frenchie Bandits above a French bulldog in a bandit mask with a red sock and a slice of pizza, surrounded by more paper Frenchies',
    color: '#14719C',
    ink: '#FFFFFF',
    button: '#FFC526',
    buttonInk: '#2A1B4A',
    store: 'https://apps.apple.com/app/id6851185944',
    tip: 'Best on a phone. To keep it there, open it in Safari, tap Share, then Add to Home Screen.'
  }
];
