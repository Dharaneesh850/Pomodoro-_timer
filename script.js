
(function(){
  "use strict";

  /* ---------- background particles ---------- */
  const starsHost = document.getElementById('stars');
  for(let i=0;i<50;i++){
    const s = document.createElement('div');
    s.className = 'star';
    s.style.left = Math.random()*100 + '%';
    s.style.top = Math.random()*100 + '%';
    s.style.animationDelay = (Math.random()*3) + 's';
    starsHost.appendChild(s);
  }
  const particleHost = document.getElementById('particles');
  const particleEmojis = ['🍅','✨','🍅','🟠'];
  for(let i=0;i<10;i++){
    const p = document.createElement('div');
    p.className = 'particle';
    p.textContent = particleEmojis[i % particleEmojis.length];
    p.style.left = Math.random()*100 + '%';
    p.style.animationDuration = (14 + Math.random()*10) + 's';
    p.style.animationDelay = (Math.random()*14) + 's';
    p.style.fontSize = (12 + Math.random()*10) + 'px';
    particleHost.appendChild(p);
  }

  /* ---------- ripple on buttons ---------- */
  document.querySelectorAll('.btn').forEach(btn=>{
    btn.addEventListener('click', function(e){
      const rect = btn.getBoundingClientRect();
      const ripple = document.createElement('span');
      const size = Math.max(rect.width, rect.height);
      ripple.className = 'ripple';
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = (e.clientX - rect.left - size/2) + 'px';
      ripple.style.top = (e.clientY - rect.top - size/2) + 'px';
      btn.appendChild(ripple);
      setTimeout(()=> ripple.remove(), 650);
    });
  });

  /* ---------- quotes ---------- */
  const quotes = [
    "Stay focused.",
    "One step at a time.",
    "Progress beats perfection.",
    "Small wins matter.",
    "Believe in yourself.",
    "Deep work, deep rest.",
    "Discipline is a form of self-respect.",
    "Slow is smooth, smooth is fast."
  ];
  const quoteEl = document.getElementById('quote');
  let quoteIndex = 0;
  function rotateQuote(){
    quoteEl.classList.add('fade');
    setTimeout(()=>{
      quoteIndex = (quoteIndex + 1) % quotes.length;
      quoteEl.textContent = quotes[quoteIndex];
      quoteEl.classList.remove('fade');
    }, 500);
  }
  setInterval(rotateQuote, 6000);

  /* ---------- timer state ---------- */
  const MODES = {
    focus: { label: 'Focus Session', duration: 25*60, cardEmoji:'🍅' },
    short: { label: 'Short Break',   duration: 5*60,  cardEmoji:'☕' },
    long:  { label: 'Long Break',    duration: 15*60, cardEmoji:'🌙' }
  };

  let currentMode = 'focus';
  let timeLeft = MODES.focus.duration;
  let totalTime = MODES.focus.duration;
  let isRunning = false;
  let tickHandle = null;
  let celebrating = false;

  let sessionsCompleted = 0;
  let focusSecondsToday = 0;
  let streak = 1;

  const timeDisplay = document.getElementById('timeDisplay');
  const modeTag = document.getElementById('modeTag');
  const ring = document.getElementById('ringProgress');
  const mascot = document.getElementById('mascot');
  const startBtn = document.getElementById('startBtn');
  const pauseBtn = document.getElementById('pauseBtn');
  const resetBtn = document.getElementById('resetBtn');
  const skipBtn = document.getElementById('skipBtn');
  const modeCards = document.querySelectorAll('.mode-card');

  const RADIUS = 130;
  const CIRC = 2 * Math.PI * RADIUS;
  ring.style.strokeDasharray = CIRC;
  ring.style.strokeDashoffset = 0;

  function formatTime(sec){
    const m = Math.floor(sec/60).toString().padStart(2,'0');
    const s = Math.floor(sec%60).toString().padStart(2,'0');
    return m + ':' + s;
  }

  function updateRing(){
    const progress = 1 - (timeLeft / totalTime);
    ring.style.strokeDashoffset = CIRC * (1 - progress);
  }

  function updateDisplay(){
    timeDisplay.textContent = formatTime(timeLeft);
    updateRing();
  }

  function setMascotState(state){
    mascot.classList.remove('state-happy','state-sleeping','state-sweating','state-dancing');
    mascot.classList.add('state-' + state);
  }

  function refreshMascot(){
    if(celebrating) return;
    if(currentMode === 'focus'){
      if(isRunning && timeLeft <= 60){ setMascotState('sweating'); }
      else{ setMascotState('happy'); }
    } else {
      setMascotState('sleeping');
    }
  }

  function setActiveModeCard(mode){
    modeCards.forEach(c=>{
      const active = c.dataset.mode === mode;
      c.classList.toggle('active', active);
      c.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  function switchMode(mode, autoplay){
    currentMode = mode;
    totalTime = MODES[mode].duration;
    timeLeft = totalTime;
    modeTag.textContent = MODES[mode].label;
    setActiveModeCard(mode);
    updateDisplay();
    refreshMascot();
    stopTicking();
    isRunning = false;
    if(autoplay){ /* left paused intentionally so the user chooses when to resume */ }
  }

  function stopTicking(){
    if(tickHandle){ clearInterval(tickHandle); tickHandle = null; }
  }

  function startTicking(){
    stopTicking();
    tickHandle = setInterval(()=>{
      if(timeLeft > 0){
        timeLeft--;
        updateDisplay();
        refreshMascot();
        if(timeLeft === 0){
          handleSessionComplete();
        }
      }
    }, 1000);
  }

  function animateCount(el, from, to, suffix){
    suffix = suffix || '';
    const duration = 700;
    const start = performance.now();
    function frame(now){
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(from + (to - from) * eased);
      el.textContent = val + suffix;
      if(t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function launchConfetti(){
    const layer = document.getElementById('confettiLayer');
    const colors = ['#FF6347','#FF8A00','#ffffff','#4CAF6E'];
    for(let i=0;i<60;i++){
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = Math.random()*100 + 'vw';
      piece.style.background = colors[i % colors.length];
      piece.style.animationDelay = (Math.random()*0.4) + 's';
      piece.style.animationDuration = (2 + Math.random()*1.2) + 's';
      piece.style.borderRadius = Math.random() > .5 ? '50%' : '2px';
      layer.appendChild(piece);
      setTimeout(()=> piece.remove(), 3400);
    }
  }

  function handleSessionComplete(){
    stopTicking();
    isRunning = false;
    celebrating = true;
    setMascotState('dancing');
    launchConfetti();

    if(currentMode === 'focus'){
      sessionsCompleted++;
      focusSecondsToday += MODES.focus.duration;
      streak++;
      animateCount(document.getElementById('statSessions'), sessionsCompleted-1, sessionsCompleted);
      animateCount(document.getElementById('statFocusTime'), Math.round((focusSecondsToday - MODES.focus.duration)/60), Math.round(focusSecondsToday/60), 'm');
      animateCount(document.getElementById('statStreak'), streak-1, streak);
    }

    const nextMode = currentMode === 'focus'
      ? (sessionsCompleted % 4 === 0 ? 'long' : 'short')
      : 'focus';

    setTimeout(()=>{
      celebrating = false;
      switchMode(nextMode, false);
    }, 2600);
  }

  /* ---------- controls ---------- */
  startBtn.addEventListener('click', ()=>{
    if(isRunning || celebrating) return;
    isRunning = true;
    startTicking();
    refreshMascot();
  });

  pauseBtn.addEventListener('click', ()=>{
    if(!isRunning) return;
    isRunning = false;
    stopTicking();
    refreshMascot();
  });

  resetBtn.addEventListener('click', ()=>{
    stopTicking();
    isRunning = false;
    celebrating = false;
    timeLeft = totalTime;
    if(currentMode === 'focus') streak = Math.max(0, streak - 1) || 0;
    updateDisplay();
    refreshMascot();
    timeDisplay.classList.add('pulse');
    setTimeout(()=> timeDisplay.classList.remove('pulse'), 300);
  });

  skipBtn.addEventListener('click', ()=>{
    stopTicking();
    isRunning = false;
    celebrating = false;
    const nextMode = currentMode === 'focus'
      ? (sessionsCompleted % 4 === 0 ? 'long' : 'short')
      : 'focus';
    switchMode(nextMode, false);
  });

  modeCards.forEach(card=>{
    card.addEventListener('click', ()=>{
      if(celebrating) return;
      switchMode(card.dataset.mode, false);
    });
  });

  /* ---------- init ---------- */
  updateDisplay();
  refreshMascot();
  animateCount(document.getElementById('statSessions'), 0, 0);
  animateCount(document.getElementById('statFocusTime'), 0, 0, 'm');
  animateCount(document.getElementById('statStreak'), 0, 1);
})();
