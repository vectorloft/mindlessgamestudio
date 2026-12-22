# Mindless Game Studio

The studio website and its games. It's plain HTML, CSS and JavaScript, so it runs on any web server with no build step.

| Folder | What it is |
|---|---|
| `index.html`, `assets/` | The studio site |
| `games/games.js` | The list of games on the home page |
| `games/buggedout/` | Buggin Out!, ready to play |
| `source/buggedout/` | Buggin Out! source code and iPhone project |

## Put it online

Upload everything except `source/`, `.git` and this file. Use an `https://` address so the games work offline and install on phones.

## Add a game

1. Put the game in its own folder in `games/`, with an `index.html` inside.
2. Put a cover picture in `assets/`.
3. Add an entry to `games/games.js`. The instructions are at the top of that file.

## Change Buggin Out!

Edit the files in `source/buggedout/game/`, not the ones in `games/buggedout/`, which get replaced. Levels, speeds and power-ups are at the top of the script in `index.html`. Then, with Node 22 or newer:

    cd source/buggedout
    npm install      # first time only
    npm run build    # updates games/buggedout/

## Open Buggin Out! on an iPhone with Xcode

    cd source/buggedout
    npm install
    npm run sync     # copies the latest game into the iPhone project
    npm run open     # opens Xcode (Mac only)

In Xcode, choose your team under **Signing & Capabilities**, plug in the phone, and press Play. If the bundle identifier is taken, change `com.mindlessgamestudio.bugginout` to one of your own.

For TestFlight, which needs a paid Apple Developer account, use **Product > Archive**.
