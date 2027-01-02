# Mindless Game Studio

The studio website and its games. It's plain HTML, CSS and JavaScript, so it runs on any web server with no build step.

| Folder | What it is |
|---|---|
| `index.html`, `assets/` | The studio site |
| `privacy/`, `support/` | The privacy and help pages. The App Store listing links to both |
| `games/games.js` | The list of games on the home page |
| `games/crumbbums/` | Crumb Bums, ready to play |
| `games/tapwrap/` | Tap Wrap, ready to play |
| `games/hugthegrumps/` | Hug the Grumps, ready to play |
| `games/frenchiebandits/` | Frenchie Bandits, ready to play |
| `games/bubzoo/` | Bubzoo, the toddler game. A first version, not listed on the home page yet |
| `games/katogami/` | Katogami, the origami rooftop runner. Not listed on the home page yet |
| `source/crumbbums/` | Crumb Bums source code and iPhone project |
| `source/tapwrap/` | Tap Wrap source code and iPhone project |
| `source/hugthegrumps/` | Hug the Grumps source code and iPhone project |
| `source/frenchiebandits/` | Frenchie Bandits source code and iPhone project |
| `source/blubblub/` | Bubzoo source code, plus its iPhone and iPad project |
| `source/katogami/` | Katogami source code. No iPhone project yet |

## Put it online

On GitHub, open **Actions > Deploy the website > Run workflow** and pick one:

- **Practice run** lists what would be uploaded and changes nothing.
- **Deploy to the live site** uploads the files that differ from the ones on the server. It never deletes anything, so remove old files by hand.

To send one game and leave everything else on the site alone, type its folder in the **One folder only** box, such as `games/crumbbums`.

It needs three [repository secrets](https://github.com/vectorloft/mindlessgamestudio/settings/secrets/actions): `FTP_SERVER`, `FTP_USERNAME` and `FTP_PASSWORD`. The FTP account's directory in Bluehost should be the site's folder. If the site is in more than one folder there, add a repository variable called `FTP_FOLDER` with the right one. The upload script is `.github/deploy/deploy.py`.

To do it by hand instead, upload everything except `source/`, `.git`, `.github` and this file. Use an `https://` address so the games work offline and install on phones.

## Add a game

1. Put the game in its own folder in `games/`, with an `index.html` inside.
2. Put a cover picture in `assets/`.
3. Add an entry to `games/games.js`. The instructions are at the top of that file.
4. Run `node source/site/build.mjs`.

## How search engines see the site

Titles, descriptions and share pictures for each game are in `games/games.js`. After changing that file, rebuild the game, then run:

    node source/site/build.mjs   # updates index.html and sitemap.xml

This writes the game cards and the details for Google into the home page, and lists the pages in `sitemap.xml`. `source/site/search.mjs` adds the tags to each game's page, only in the website copy, not the iPhone app. Games that aren't in `games/games.js` stay out of the sitemap.

## Change Crumb Bums

Edit the files in `source/crumbbums/game/`, not the ones in `games/crumbbums/`, which get replaced. Levels, speeds and power-ups are at the top of the script in `index.html`. Then, with Node 22 or newer:

    cd source/crumbbums
    npm install      # first time only
    npm run build    # updates games/crumbbums/

## Change Tap Wrap

Edit the files in `source/tapwrap/game/`. Levels and speeds are at the top of the script in `index.html`, and the drawings are in `art.js`. There's nothing to install for the website version:

    cd source/tapwrap
    node build.mjs   # updates games/tapwrap/

The iPhone app gives away the living room (levels 1 to 5) and sells the rest in one purchase, `com.mindlessgamestudio.tapwrap.alllevels`. The website never locks them. The settings are in `SHOP` in `index.html`; `free` is how many levels come free.

## Change Hug the Grumps

This works the same way as Tap Wrap, in `source/hugthegrumps/`:

    cd source/hugthegrumps
    node build.mjs   # updates games/hugthegrumps/

The iPhone app gives away the Park and the Quilt (levels 1 to 12) and sells the other six stages in one purchase, `com.mindlessgamestudio.hugthegrumps.allstages`. The website never locks them. The settings are in `SHOP` in `index.html`.

## Change Frenchie Bandits

This works the same way too, in `source/frenchiebandits/`:

    cd source/frenchiebandits
    node build.mjs   # updates games/frenchiebandits/

The iPhone app sells every stage after the first in one purchase, `com.mindlessgamestudio.frenchiebandits.allstages`. The website never locks them. The settings are in `SHOP` in `index.html`.

The game used to be called Sock Bandits. `games/sockbandits/` only sends old links to the new address.

## Change Katogami

Edit the files in `source/katogami/game/`. `TUNE` and `LEVELS` at the top of the script in `index.html` set the stars, hazards, speeds and levels. `CREW` holds Kat and her friends: what they say, and what each is good at (the numbers are in `TUNE.tricks`). `fold.js` has the paper folding, with every friend's folds in `PAPER`. `art.js` draws everything on the rooftops, `pics/` has Matt's pictures, and `fonts.js` has the two typefaces. Tap Kat's own roof to throw a star to the other one, or tap the other roof to jump there. Add `#unlocked` to the address to open every chapter and friend.

    cd source/katogami
    node build.mjs   # updates games/katogami/

The game used to be called Lantern Run.

## Change Bubzoo

Edit the files in `source/blubblub/game/`. Speeds and timings are in `TUNE` in `index.html`, and the drawings are in `art.js` (the sea), `farm.js` (the farm), `jungle.js` (the jungle), `space.js` (space) and `snow.js` (the snow day). The start screen logo is in `logo.js`, and `icons/icon-source.js` draws the app icon from the same pieces. `WORLDS` in `index.html` lists each place: who lives there, who visits, the colors and who carries everybody to the next place.

    cd source/blubblub
    node build.mjs   # updates games/bubzoo/

A tap pops a bubble when the finger lifts. A finger that moves more than `TUNE.wobble` drags the bubble instead.

There's no practice and no score. If nobody taps, a fish gets a bubble by itself to show how. Grown-ups hold the three dots in the corner for sound and the way out.

The app sells one purchase that opens every world but the Sea. Its ID and the free world are in `SHOP` in `index.html`. The website never locks anything. Until someone buys, a character stops the game for 10 seconds with a joke for parents, after 10 minutes of play and every 5 after that, and a card shows when they open it again. The timings are the `promo` settings in `TUNE`, and the characters and jokes are the `TALK` list.

The grown-ups menu has a More Games card, behind the same adult question because Apple wants links out of a kids' app kept there. Its games are the `GAMES` list in `index.html`. A game without a `link` says SOON and can't be tapped. Tap Wrap and Hug the Grumps need theirs once they're on the App Store, ideally before Bubzoo is sent to Apple. A new game's icon also goes in `build.mjs`.

## Change the how-to-play practice

Every game but Bubzoo opens with a short practice the first time someone plays, and the `?` on the title screen replays it. The steps are in `lessons` in each game's `index.html`: what to say, what to put on the screen, and how to tell it's done.

## Open Frenchie Bandits on an iPhone with Xcode

    cd source/frenchiebandits
    npm install
    npm run sync
    npm run open

Press Play with the phone plugged in. Runs from Xcode use a pretend store (`ios/App/App/Purchases.storekit`), so buying is free and needs nothing set up with Apple. To lock the stages again, refund the purchase in **Debug > StoreKit > Manage Transactions**. TestFlight and the App Store use the purchase in App Store Connect instead.

## Open Tap Wrap on an iPhone with Xcode

This works the same way as Frenchie Bandits, pretend store included, in `source/tapwrap/`:

    cd source/tapwrap
    npm install
    npm run sync
    npm run open

## Open Hug the Grumps on an iPhone with Xcode

This works the same way too, in `source/hugthegrumps/`:

    cd source/hugthegrumps
    npm install
    npm run sync
    npm run open

## Open Bubzoo on an iPhone or iPad with Xcode

    cd source/blubblub
    npm install
    npm run sync
    npm run open

Runs from Xcode use a pretend store (`ios/App/App/Purchases.storekit`), as in Frenchie Bandits. The app turns every way, keeps the screen on while it's open, and makes a swipe from the edge of the screen work only the second time, so small hands don't leave by accident (`GameViewController` in `SceneDelegate.swift`). Run `node icon-source.js` in `icons/` to redraw the icon and the launch picture, save the icons without an alpha channel (Apple refuses one), then copy `icon-1024.png` over the one in `Assets.xcassets/AppIcon.appiconset`.

## Open Crumb Bums on an iPhone with Xcode

    cd source/crumbbums
    npm install
    npm run sync     # copies the latest game into the iPhone project
    npm run open     # opens Xcode (Mac only)

In Xcode, choose your team under **Signing & Capabilities**, plug in the phone, and press Play. If the bundle identifier is taken, change `com.mindlessgamestudio.crumbbums` to one of your own.

For TestFlight, which needs a paid Apple Developer account, use **Product > Archive**.

Xcode Cloud can build the app too. Before each build it runs `source/crumbbums/ios/App/ci_scripts/ci_post_clone.sh`, which installs Node and copies in the latest game. It also needs `Package.resolved`, inside `App.xcodeproj`, to be in the repo.
