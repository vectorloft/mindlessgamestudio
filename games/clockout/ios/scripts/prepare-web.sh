#!/bin/bash
# Build-time only: copy the shared web game into the native app; no network or Node required.
set -euo pipefail
IOS_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
GAME_ROOT="$(cd "$IOS_ROOT/.." && pwd)"
OUT="${1:?Usage: prepare-web.sh output-directory}"
mkdir -p "$OUT"
# Remove just generated files, not the containing build product.
rm -rf "$OUT/assets"
cp -R "$GAME_ROOT/assets" "$OUT/assets"
for name in index.html style.css game.js audio.js cinema.js records.js overtime.js rewards.js gear.js; do
  test -s "$GAME_ROOT/$name"
  cp "$GAME_ROOT/$name" "$OUT/$name"
done
for name in game.js audio.js records.js overtime.js rewards.js; do
  /usr/bin/perl -pi -e 's/\blocalStorage\b/(window.ClockStorage || localStorage)/g' "$OUT/$name"
done
# Force gestures even with an attached mouse or keyboard; preserve combat and art geometry.
 /usr/bin/perl -pi -e 's/const desktop=typeof matchMedia/const desktop=!window.ClockNative\&\&typeof matchMedia/' "$OUT/game.js"
# The shared game handles both visibility and native interruptions directly.
# audio.js selects the native AVAudioPlayer bridge directly when available.
# Native data URLs allow canvas gear rendering without file-origin canvas restrictions.
 /usr/bin/perl -pi -e 's/img\.src=\x27assets\/\x27\+src/if(window.ClockNative)window.ClockNative.sprite(src).then(u=>img.src=u).catch(reject);else img.src=\x27assets\/\x27+src/' "$OUT/gear.js"
 /usr/bin/perl -pi -e 's#<!-- NATIVE_SETTINGS -->#<div class="native-settings"><button type="button" class="audio-toggle" id="nativeHaptics" aria-pressed="true">HAPTICS <b>ON</b></button><button type="button" class="audio-toggle" id="nativeHapticTest">TEST HAPTICS</button><span id="nativeHapticStatus" role="status"></span><button type="button" class="audio-toggle" id="nativePrivacy">PRIVACY POLICY</button></div>#' "$OUT/index.html"
cat >> "$OUT/style.css" <<'CSS'
.native-settings{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%;flex:none}
.native-settings .audio-toggle{min-height:44px}
#nativeHapticStatus{grid-column:1/-1;font-size:13px;color:#c7d8e0;text-align:center}
#nativeHapticStatus:empty{display:none}
#nativePrivacy{grid-column:1/-1}
CSS
# Fail immediately if the web engine changes and a native integration no longer matches.
grep -q 'ClockNative.onSuspend' "$OUT/game.js"
grep -q 'ClockNative.haptic' "$OUT/audio.js"
grep -q 'ClockNative.play' "$OUT/audio.js"
grep -q 'ClockNative.sprite' "$OUT/gear.js"
grep -q 'nativePrivacy' "$OUT/index.html"
test -s "$OUT/assets/clock-out-logo.webp"
test -s "$OUT/assets/audio/shift.mp3"
