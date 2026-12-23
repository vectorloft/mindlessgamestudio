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
