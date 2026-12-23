(() => {
  'use strict';
  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const list = document.getElementById('list');
  if (list && Array.isArray(window.GAMES)) {
    const cards = window.GAMES.map((g, i) => {
      const url = 'games/' + g.folder + '/';
      const card = make('article', 'game'); card.style.setProperty('--cover-color', g.color);
      const cover = make('a', 'cover'); cover.href = url; cover.tabIndex = -1; cover.setAttribute('aria-hidden', 'true');
      const img = make('img'); img.src = g.cover; img.alt = g.coverText || ''; img.width = 1400; img.height = 1344; img.decoding = 'async'; if (i > 1) img.loading = 'lazy';
      cover.append(img);
      const info = make('div', 'info');
      const play = make('a', 'play button', 'Play now'); play.href = url; play.setAttribute('aria-label', 'Play ' + g.title);
      const arrow = make('span', '', '↗'); arrow.setAttribute('aria-hidden','true'); play.append(arrow);
      info.append(make('h3', '', g.title), make('p', 'line', g.line), make('p', 'about', g.about), play);
      card.append(cover, info);
      return card;
    });
    list.replaceChildren(...cards);
  }

  // The header is kept out of the opening frame and appears as soon as the visitor scrolls.
  if (document.body.classList.contains('home')) {
    const body = document.body;
    const updateNav = () => body.classList.toggle('nav-visible', window.scrollY > 48);
    body.classList.add('has-scroll-nav');
    updateNav();
    window.addEventListener('scroll', updateNav, {passive:true});
  }

  const panel = document.getElementById('brain-panel'), sw = document.getElementById('switch'), count = document.getElementById('count'), state = document.getElementById('switch-state');
  if (!panel || !sw || !count || !state) return;
  const said = {
    1: 'See? Nothing.', 2: 'Still nothing.', 3: 'Three flips. Same result.', 5: 'You can stop any time.', 8: 'Eight flips. Very mindless of you.',
    12: 'Honestly, this is what we were going for.', 20: 'Twenty. There are actual games down there.', 35: 'We are a little worried now.', 50: 'Fifty flips. You win. There is no prize.', 100: 'One hundred. Would you like a job?'
  };
  let flips = 0, audio = null, messageTimer;
  const floating = document.getElementById('floating-switch');
  const click = on => {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state !== 'running') audio.resume().catch(()=>{});
      const t = audio.currentTime, o = audio.createOscillator(), g = audio.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(on ? 190 : 430, t); o.frequency.exponentialRampToValueAtTime(70, t + .08);
      g.gain.setValueAtTime(.09, t); g.gain.exponentialRampToValueAtTime(.001, t + .09);
      o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + .1);
    } catch (e) { /* no sound, no problem */ }
  };
  sw.addEventListener('click', () => {
    const on = panel.classList.toggle('on');
    panel.classList.remove('pop');
    if (!on) { void panel.offsetWidth; panel.classList.add('pop'); }
    sw.setAttribute('aria-checked', String(on)); state.textContent = on ? 'On' : 'Off';
    flips++; click(on);
    count.textContent = said[flips] || (flips + ' flips.');
    if (floating) {
      floating.classList.add('message-visible');
      clearTimeout(messageTimer);
      messageTimer = setTimeout(() => floating.classList.remove('message-visible'), 2300);
    }
  });
  panel.addEventListener('animationend', () => panel.classList.remove('pop'));
})();
