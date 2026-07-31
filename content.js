(() => {
  let lastUrl = location.href;
  let flashTimeout = null;

  let alarmCtx = null;
  let alarmTimeout = null;

  function stopAlarm() {
    if (alarmTimeout) { clearTimeout(alarmTimeout); alarmTimeout = null; }
    if (alarmCtx) { alarmCtx.close(); alarmCtx = null; }
  }

  function playAlarmBeep(ctx, freq, startTime) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(0.5, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.18);
    osc.start(startTime);
    osc.stop(startTime + 0.18);
  }

  function playAlarm() {
    stopAlarm();
    alarmCtx = new AudioContext();
    const ctx = alarmCtx;
    const t = ctx.currentTime;
    // Three ascending tones per cycle: 660 → 880 → 1100 Hz
    playAlarmBeep(ctx, 660,  t + 0.00);
    playAlarmBeep(ctx, 880,  t + 0.22);
    playAlarmBeep(ctx, 1100, t + 0.44);
    // Loop every 1s until stopped
    alarmTimeout = setTimeout(playAlarm, 1000);
  }

  function clearRed() {
    document.body.style.removeProperty('background-color');
    document.body.style.removeProperty('transition');
    document.removeEventListener('click', clearRed);
    stopAlarm();
  }

  function flashRed() {
    document.body.style.transition = 'background-color 0.15s ease';
    document.body.style.setProperty('background-color', '#ff3333', 'important');
    document.addEventListener('click', clearRed, { once: true });
  }

  function selectRandomOption() {
    const options = Array.from(
      document.querySelectorAll('button[id^="multiple-choice-"]')
    ).filter(btn => btn.getAttribute('aria-disabled') !== 'true');

    if (options.length === 0) return;
    const pick = options[Math.floor(Math.random() * options.length)];
    pick.click();
  }

  function shouldAlert(url) {
    return url.includes('question/') || url.includes('/poll');
  }

  function onNewQuestion() {
    console.log('[iClicker Alert] Triggered:', location.href);
    flashRed();
    playAlarm();
    setTimeout(selectRandomOption, 800);
  }

  function onUrlChange() {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      if (shouldAlert(location.href)) onNewQuestion();
    }
  }

  const originalPushState = history.pushState.bind(history);
  const originalReplaceState = history.replaceState.bind(history);

  window.addEventListener('hashchange', onUrlChange);
  window.addEventListener('popstate', onUrlChange);
  history.pushState = (...args) => { originalPushState(...args); onUrlChange(); };
  history.replaceState = (...args) => { originalReplaceState(...args); onUrlChange(); };
  setInterval(onUrlChange, 300);

  console.log('[iClicker Alert] Extension loaded, watching for questions...');
})();
