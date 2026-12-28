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
 /usr/bin/perl -pi -e 's/const desktop=typeof matchMedia/const desktop=!window.ClockNative\&\&typeof matchMedia/; s/navigator\.vibrate\?\.\(kind/window.ClockNative?window.ClockNative.haptic(kind):navigator.vibrate?.(kind/' "$OUT/game.js"
# Backgrounding invokes pause only while a fight or cinematic is active.
 /usr/bin/perl -pi -e 's/requestAnimationFrame\(frame\)\}\)\(\);/if(window.ClockNative)window.ClockNative.onSuspend=()=>{if(state==="play")pause();else sound.pause()};requestAnimationFrame(frame)})();/' "$OUT/game.js"
# Use native AVAudioPlayer rather than fetch() on a file URL.
 /usr/bin/perl -pi -e 's/function unlock\(\)\{/function unlock(){if(window.ClockNative)return;/; s/if\(!settings\.sfx\|\|!names\.includes\(name\)\)return;/if(!settings.sfx||!names.includes(name))return;if(window.ClockNative){window.ClockNative.play(name);return}/; s/function updateMusic\(\)\{/function updateMusic(){if(window.ClockNative){window.ClockNative.music(active\&\&settings.music\&\&!document.hidden);return}/; s/function menu\(\)\{pause\(\);/function menu(){pause();if(window.ClockNative)window.ClockNative.music(false,true);/' "$OUT/audio.js"
# Native data URLs allow canvas gear rendering without file-origin canvas restrictions.
 /usr/bin/perl -pi -e 's/img\.src=\x27assets\/\x27\+src/if(window.ClockNative)window.ClockNative.sprite(src).then(u=>img.src=u).catch(reject);else img.src=\x27assets\/\x27+src/' "$OUT/gear.js"
 /usr/bin/perl -pi -e 's#</div></section>\s*$#</div><div class="native-settings"><button type="button" class="audio-toggle" id="nativeHaptics" aria-pressed="true">HAPTICS <b>ON</b></button><button type="button" class="audio-toggle" id="nativePrivacy">PRIVACY POLICY</button></div></section>#' "$OUT/index.html"
cat >> "$OUT/style.css" <<'CSS'
.native-settings{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%;flex:none}
.native-settings .audio-toggle{min-height:44px}
CSS
# Fail immediately if the web engine changes and a native integration no longer matches.
grep -q 'ClockNative.onSuspend' "$OUT/game.js"
grep -q 'ClockNative.haptic' "$OUT/game.js"
grep -q 'ClockNative.play' "$OUT/audio.js"
grep -q 'ClockNative.sprite' "$OUT/gear.js"
grep -q 'nativePrivacy' "$OUT/index.html"
test -s "$OUT/assets/clock-out-logo.webp"
test -s "$OUT/assets/audio/shift.mp3"
