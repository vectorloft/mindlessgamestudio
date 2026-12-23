#!/bin/sh
# Xcode Cloud runs this after it copies the repo, before it builds the app.
# It installs Node and puts the latest game into the iPhone project, which isn't stored in the repo.
set -e

export HOMEBREW_NO_AUTO_UPDATE=1 HOMEBREW_NO_INSTALL_CLEANUP=1
command -v node >/dev/null 2>&1 || brew install node

cd "$(dirname "$0")/../../.." # source/frenchiebandits
npm ci
npm run sync
