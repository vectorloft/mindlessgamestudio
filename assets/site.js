{
  'use strict';
  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

  /* ---- games, from games/games.js ---- */
  const list = document.getElementById('list');
  const cards = (window.GAMES || []).map((g, i) => {
    const url = 'games/' + g.folder + '/';
    const card = make('article', 'game'); card.style.background = g.color; card.style.color = g.ink;
    const cover = make('a', 'cover'); cover.href = url; cover.tabIndex = -1; cover.setAttribute('aria-hidden', 'true');
    const img = make('img'); img.src = g.cover; img.alt = g.coverText || ''; img.width = 1400; img.height = 1344; if (i) img.loading = 'lazy';
    cover.append(img);
    const info = make('div', 'info');
    const play = make('a', 'play', 'Play'); play.href = url; play.style.background = g.button; play.style.color = g.buttonInk; play.setAttribute('aria-label', 'Play ' + g.title);
    // The cover already shows the title in big letters, so the heading is for screen readers and search
    info.append(make('h3', 'hidden', g.title), make('p', 'line', g.line), make('p', 'about', g.about), play);
    if (g.tip) info.append(make('p', 'tip', g.tip));
    card.append(cover, info);
    return card;
  });
  list.replaceChildren(...cards, make('p', 'next', 'The next game goes here, once we think of it.'));

  /* ---- the switch that does nothing ---- */
  const root = document.documentElement, sw = document.getElementById('switch'), count = document.getElementById('count');
  const theme = document.querySelector('meta[name=theme-color]');
  const said = {
    1: 'See? Nothing.', 2: 'Still nothing.', 3: 'Three flips. Same result.', 5: 'You can stop any time.', 8: 'Eight flips. Very mindless of you.',
    12: 'Honestly, this is what we were going for.', 20: 'Twenty. There are actual games down there.', 35: 'We are a little worried now.', 50: 'Fifty flips. You win. There is no prize.', 100: 'One hundred. Would you like a job?'
  };
  let flips = 0, audio = null;
  const click = down => { // a small plastic clack
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state !== 'running') audio.resume();
      const t = audio.currentTime, o = audio.createOscillator(), g = audio.createGain();
      o.type = 'square'; o.frequency.setValueAtTime(down ? 190 : 260, t); o.frequency.exponentialRampToValueAtTime(70, t + .035);
      g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + .05);
      o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + .06);
    } catch (e) { /* no sound, no problem */ }
  };
  sw.addEventListener('click', () => {
    const off = root.classList.toggle('off');
    sw.setAttribute('aria-checked', String(!off));
    theme.content = off ? '#2B0A3D' : '#FF9EC7';
    flips++; click(off);
    if (said[flips]) count.textContent = said[flips];
    else if (flips > 5) count.textContent = flips + ' flips.';
  });
}
