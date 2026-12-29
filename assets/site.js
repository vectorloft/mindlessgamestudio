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
      const row = make('div', 'actions'); row.append(play);
      if (g.store) {
        const get = make('a', 'store-badge');
        get.href = g.store;
        get.setAttribute('aria-label', 'Download ' + g.title + ' on the App Store');
        const badge = make('img');
        badge.src = 'assets/download-on-the-app-store.svg';
        badge.alt = 'Download on the App Store';
        badge.width = 141; badge.height = 47;
        get.append(badge); row.append(get);
      }
      info.append(make('h3', '', g.title), make('p', 'line', g.line), make('p', 'about', g.about), row);
      card.append(cover, info);
      return card;
    });
    list.replaceChildren(...cards);
  }

  // Completely unnecessary, therefore completely on brand.
  let mascotAudio = null, lastFart = null;
  const fart = () => {
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      mascotAudio = mascotAudio || new Audio();
      const ctx = mascotAudio;
      if (ctx.state === 'suspended') ctx.resume().catch(()=>{});
      if (lastFart) { try { lastFart.stop(); } catch (_) {} }
      const duration = .43 + Math.random() * .2;
      const rate = ctx.sampleRate, buffer = ctx.createBuffer(1, Math.ceil(rate * duration), rate);
      const data = buffer.getChannelData(0);
      let phase = 0, noise = 0;
      const pitch = 110 + Math.random()*35;
      for (let i=0; i<data.length; i++) {
        const t = i/rate, x = t/duration;
        phase += 2*Math.PI*(pitch*(1-x*.58)+12*Math.sin(t*64))/rate;
        noise = .86*noise + .14*(Math.random()*2-1);
        const flutter = .62 + .38*Math.sin(2*Math.PI*(18*t+4*t*t));
        const envelope = Math.min(1,t/.025) * Math.pow(1-x,1.25);
        const buzz = Math.tanh(2.5*Math.sin(phase)+.72*Math.sin(phase*2)+.35*Math.sin(phase*3));
        data[i] = envelope * flutter * (.74*buzz + .42*noise);
      }
      const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
      source.buffer=buffer;filter.type='lowpass';filter.frequency.value=950;filter.Q.value=.7;gain.gain.value=.19;
      source.connect(filter);filter.connect(gain);gain.connect(ctx.destination);lastFart=source;
      source.onended=()=>{if(lastFart===source)lastFart=null;source.disconnect();filter.disconnect();gain.disconnect();};
      source.start();
    } catch (_) { /* The gag still works visually on silent or unsupported devices. */ }
  };
  document.querySelectorAll('.brain-fart').forEach(brain => {
    let timer;
    brain.addEventListener('click', () => {
      clearTimeout(timer);
      brain.classList.remove('farting');
      void brain.offsetWidth;
      brain.classList.add('farting');
      fart();
      timer = setTimeout(()=>brain.classList.remove('farting'), 680);
    });
  });

  // Native form validation first, then submit to the same-origin mail endpoint.
  const ideaForm = document.getElementById('idea-form');
  if (ideaForm) {
    const status = document.getElementById('idea-status');
    const submit = ideaForm.querySelector('button[type=submit]');
    const showStatus = (message, state) => {
      status.hidden = false;
      status.textContent = message;
      status.dataset.state = state;
    };
    ideaForm.addEventListener('submit', async event => {
      event.preventDefault();
      if (!ideaForm.reportValidity()) return;
      if (!['mindlessgamestudio.com','www.mindlessgamestudio.com'].includes(window.location.hostname)) {
        showStatus('Preview only — your idea hasn’t been sent. Submissions will be enabled on the live site.', 'preview');
        return;
      }
      submit.disabled = true;
      showStatus('Sending your idea…', 'pending');
      try {
        const response = await fetch(ideaForm.action, {method:'POST', body:new URLSearchParams(new FormData(ideaForm)), headers:{Accept:'application/json'}});
        const result = await response.json();
        if (response.status === 422 && result.ok === false) {
          showStatus('This form is for game ideas, not promotional or sales messages. Please revise your idea and try again.', 'error');
          return;
        }
        if (!response.ok || result.ok !== true) throw new Error(result.message || 'Could not send your idea. Please try again.');
        ideaForm.reset();
        showStatus('Idea received! Thanks for doing the thinking.', 'success');
      } catch (error) {
        showStatus('Could not send your idea right now. Try again or email info@mindlessgamestudio.com.', 'error');
      } finally {
        submit.disabled = false;
      }
    });
  }

  // The header is kept out of the opening frame and appears as soon as the visitor scrolls.
  if (document.body.classList.contains('home')) {
    const body = document.body;
    const updateNav = () => body.classList.toggle('nav-visible', window.scrollY > 48);
    body.classList.add('has-scroll-nav');
    updateNav();
    window.addEventListener('scroll', updateNav, {passive:true});
  }

  // The light switch controls the site's appearance; save only the local preference.
  const root = document.documentElement;
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const applyTheme = dark => {
    if (dark) root.dataset.theme = 'dark';
    else delete root.dataset.theme;
    if (themeMeta) themeMeta.content = dark ? '#181818' : '#F5F1E7';
  };
  applyTheme(root.dataset.theme === 'dark');

  const panel = document.getElementById('brain-panel'), sw = document.getElementById('switch'), count = document.getElementById('count'), state = document.getElementById('switch-state');
  if (!panel || !sw || !count || !state) return;
  const said = {
    3: 'Three flips. Very productive.', 5: 'You can stop any time.', 8: 'Eight flips. Very mindless of you.',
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
  const syncSwitch = dark => {
    panel.classList.toggle('on', dark);
    sw.setAttribute('aria-checked', String(!dark));
    state.textContent = dark ? 'Off — dark theme' : 'On — light theme';
  };
  syncSwitch(root.dataset.theme === 'dark');
  count.textContent = root.dataset.theme === 'dark' ? 'Lights out.' : 'Lights on.';
  sw.addEventListener('click', () => {
    const dark = root.dataset.theme !== 'dark';
    applyTheme(dark);
    syncSwitch(dark);
    try { localStorage.setItem('mindless-theme', dark ? 'dark' : 'light'); } catch (e) { /* Still works if storage is unavailable. */ }
    panel.classList.remove('pop');
    if (!dark) { void panel.offsetWidth; panel.classList.add('pop'); }
    flips++; click(!dark);
    count.textContent = said[flips] || (dark ? 'Lights out.' : 'Lights on.');
    if (floating) {
      floating.classList.add('message-visible');
      clearTimeout(messageTimer);
      messageTimer = setTimeout(() => floating.classList.remove('message-visible'), 2300);
    }
  });
  panel.addEventListener('animationend', () => panel.classList.remove('pop'));
})();
