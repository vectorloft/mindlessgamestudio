// Every game on the site, in the order they appear.
//
// To add a game:
//   1. Put it in its own folder here, like games/newgame/ with an index.html inside.
//   2. Put its cover picture in assets/ (about 1400 x 1344, with a flat background colour).
//   3. Copy the block below, change the words, and set `color` to the cover's background.
//   4. Once it's on the App Store, add `store` with its link to show the official App Store badge.
//   5. Write `search`, what Google shows: a title of about 60 characters that says what kind of game it is,
//      and a description of about 150. `share` is the picture shown with a shared link (1200 x 630).
//   6. Build the game, then run "node source/site/build.mjs" to update the home page and sitemap.xml.
window.GAMES = [
  {
    folder: 'crumbbums',
    search: {
      title: 'Crumb Bums: Free Bug Squishing Game | Mindless Game Studio',
      description: 'Squish paper bugs and drag your snack out of reach in Crumb Bums, a free bug squishing game. Play in your browser or on iPhone. No ads, no account.'
    },
    share: 'assets/share-crumbbums.jpg',
    title: 'Crumb Bums',
    line: 'Squish the bugs. Save the snack.',
    about: 'Drag your cookie out of reach while you tap ants, flies and one very annoyed queen. Ten levels, two bosses, and a ladybug you should try not to squish.',
    cover: 'assets/crumbbums.webp',
    coverText: 'Crumb Bums on a big bitten cookie, surrounded by paper bugs',
    color: '#58B368', // the card
    ink: '#14301B',   // text on the card
    button: '#EE2D55',
    buttonInk: '#FFFFFF',
    store: 'https://apps.apple.com/us/app/crumb-bums/id6850859938',
    tip: 'Best on a phone. To keep it there, open it in Safari, tap Share, then Add to Home Screen.'
  },
  {
    folder: 'tapwrap',
    search: {
      title: 'Tap Wrap: Free Christmas Gift Wrapping Game | Mindless Game Studio',
      description: 'Wrap the runaway toys before they escape in Tap Wrap, a free Christmas gift wrapping game. Play in your browser or on iPhone. No ads, no account.'
    },
    share: 'assets/share-tapwrap.jpg',
    store: 'https://apps.apple.com/us/app/tap-wrap/id6852813771',
    title: 'Tap Wrap',
    line: 'The toys are making a run for it.',
    about: 'Tap each toy to wrap it, tape it and tie the bow before it reaches the pet door. Thirty levels, from the living room to a frozen pond, a toy workshop full of moving belts and a very full bathtub, four bosses who are too big for the door, and a cat who does not want to be a present.',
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
    search: {
      title: 'Hug the Grumps: Free Cute Hugging Game | Mindless Game Studio',
      description: 'Hug grumpy paper animals until they cheer up in Hug the Grumps, a free, cute tapping game. Play in your browser or on iPhone. No ads, no account.'
    },
    share: 'assets/share-hugthegrumps.jpg',
    title: 'Hug the Grumps',
    line: 'Everybody needs a hug. Tap to give one.',
    about: 'Hug each grump until it cheers up, before it stomps your flowers. Six levels, hedgehogs you should time carefully, a rain cloud with feelings, and a king who needs a lot of hugs.',
    cover: 'assets/hugthegrumps.webp',
    coverText: 'Hug the Grumps above a big blue grump smiling in a hug, surrounded by grumpy paper animals',
    color: '#5B3FC3',
    ink: '#FFFFFF',
    button: '#FFC526',
    buttonInk: '#2A1B4A',
    store: 'https://apps.apple.com/us/app/hug-the-grumps/id6853187916',
    tip: 'Best on a phone. To keep it there, open it in Safari, tap Share, then Add to Home Screen.'
  },
  {
    folder: 'frenchiebandits',
    search: {
      title: 'Frenchie Bandits: Free French Bulldog Game | Mindless Game Studio',
      description: 'Boop masked French bulldogs before they steal your socks in Frenchie Bandits, a free dog game. Play in your browser or on iPhone. No ads, no account.'
    },
    share: 'assets/share-frenchiebandits.jpg',
    title: 'Frenchie Bandits',
    line: 'Boop the bandits. Save the socks and the snacks.',
    about: 'Masked Frenchies are raiding the washing line, the dinner table and the couch, and one is lifting a leg in the hallway. Boop them in time, then pull the sleepy ones into bed. Thirty levels, five stages, a case of the zoomies, one good dog you should leave alone, and a very large boss who will not budge.',
    cover: 'assets/frenchiebandits.webp',
    coverText: 'Frenchie Bandits above a French bulldog in a bandit mask with a red sock and a slice of pizza, surrounded by more paper Frenchies',
    color: '#14719C',
    ink: '#FFFFFF',
    button: '#FFC526',
    buttonInk: '#2A1B4A',
    store: 'https://apps.apple.com/us/app/frenchie-bandits/id6851185944',
    tip: 'Best on a phone. To keep it there, open it in Safari, tap Share, then Add to Home Screen.'
  }
];
