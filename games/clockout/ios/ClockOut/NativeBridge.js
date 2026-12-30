(() => {
  'use strict';
  const values = Object.assign({}, window.__clockOutSaves || {});
  delete window.__clockOutSaves;
  const send = (action, payload = {}) => window.webkit.messageHandlers.clockout.postMessage({action, ...payload});
  const quiet = (action, payload) => { send(action, payload).catch(() => {}); };
  window.ClockStorage = {
    getItem: key => Object.prototype.hasOwnProperty.call(values, key) ? values[key] : null,
    setItem(key, value) { values[key] = String(value); quiet('save', {key, value: String(value)}); }
  };
  window.ClockNative = {
    ready: () => quiet('bootReady'),
    play: name => quiet('sound', {name}),
    prepareAudio: () => quiet('prepareAudio'),
    music: (playing, reset = false, track = 'shift') => quiet('music', {playing, reset, track}),
    haptic: kind => quiet('haptic', {kind}),
    testHaptics: () => send('haptic', {kind:'test'}),
    sprite: name => send('sprite', {name}),
    active: true,
    setActive(active) { this.active = !!active; if (!this.active) this.onSuspend?.(); else this.onActive?.(); },
    suspend() { this.setActive(false); },
    onSuspend: null,
    onActive: null
  };
  const syncHaptics = () => {
    const button = document.getElementById('nativeHaptics');
    if (button) {
      const enabled = window.ClockStorage.getItem('clock-out-haptics-v1') !== 'off';
      button.innerHTML = 'HAPTICS <b>' + (enabled ? 'ON' : 'OFF') + '</b>';
      button.setAttribute('aria-pressed', String(enabled));
      const test = document.getElementById('nativeHapticTest');
      if(test)test.disabled=!enabled;
    }
  };
  document.addEventListener('DOMContentLoaded', () => {
    syncHaptics();
    const overlay = document.getElementById('overlay');
    if (overlay) new MutationObserver(syncHaptics).observe(overlay, {childList: true});
  });
  document.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.id === 'nativePrivacy') quiet('privacy');
    if (button.id === 'nativeHapticTest') {
      const status=document.getElementById('nativeHapticStatus');
      window.ClockNative.testHaptics().then(sent=>{if(status)status.textContent=sent?'Test sent — feel two taps.':'Haptics are off or unavailable.';}).catch(()=>{if(status)status.textContent='Haptic test unavailable.'});
    }
    if (button.id === 'nativeHaptics') {
      const prev = window.ClockStorage.getItem('clock-out-haptics-v1');
      window.ClockStorage.setItem('clock-out-haptics-v1', prev === 'off' ? 'on' : 'off');
      syncHaptics();
      if (prev === 'off') window.ClockNative.haptic('test');
    }
  });
})();
