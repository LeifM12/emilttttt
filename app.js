(() => {
  'use strict';

  const pics = [
    { label: 'pic 1', src: './6233d33df649427a9613676acc99c77d~tplv-jj85edgx6n-image-origin.jpeg' },
    { label: 'pic 2', src: encodeURI('./Skjermbilde 2026-12-10 kl. 22.29.47.png') },
  ];

  const mogQuotes = [
    'haha i mog u',
    'im way taller lol',
    'look at my square jaw',
    'aura +9999999',
    'get mogged',
    'i do 500 pushups',
  ];

  const fartWords = ['pffft', 'BRAAAP', 'toot', 'stinky!!', 'ewww'];

  let currentPic = 0;
  let poopCount = 0;
  let fartCount = 0;
  let mogLevel = 0;
  let isSpinning = false;
  let audioCtx = null;

  const stageBox = document.getElementById('stageBox');
  const personWrap = document.getElementById('personWrap');
  const personImg = document.getElementById('personImg');
  const personCaption = document.getElementById('personCaption');
  const moggerWrap = document.getElementById('moggerWrap');
  const speechBubble = document.getElementById('speechBubble');
  const fxLayer = document.getElementById('fxLayer');
  const counter = document.getElementById('counter');
  const picRow = document.getElementById('picRow');
  const fileInput = document.getElementById('fileInput');

  const poopBtn = document.getElementById('poopBtn');
  const fartBtn = document.getElementById('fartBtn');
  const mogBtn = document.getElementById('mogBtn');
  const spinBtn = document.getElementById('spinBtn');
  const resetBtn = document.getElementById('resetBtn');

  function getAudio() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  // Silly cartoon fart sound
  function playFart(short = false) {
    const ctx = getAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = short ? 0.22 : 0.48;

    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    const startFreq = 75 + Math.random() * 40;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(36 + Math.random() * 16, now + dur);

    lfo.frequency.setValueAtTime(22 + Math.random() * 14, now);
    lfoGain.gain.setValueAtTime(28, now);
    lfo.connect(lfoGain).connect(osc.frequency);

    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + dur + 0.03);
    lfo.stop(now + dur + 0.03);
  }

  // Cartoon plop sound
  function playPlop() {
    const ctx = getAudio();
    if (!ctx) return;
    const now = ctx.currentTime + 0.14;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.12);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  // Meme vine boom sound
  function playBoom() {
    const ctx = getAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.55);
    gain.gain.setValueAtTime(0.45, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.72);
  }

  // Cartoon boing
  function playBoing() {
    const ctx = getAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.22);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  function updateCounter() {
    counter.textContent = `poops: ${poopCount} | farts: ${fartCount} | mog level: ${mogLevel}`;
  }

  function updatePersonTransform() {
    // Shrinks the person slightly more each time you mog him!
    const scale = Math.max(0.42, 1 - mogLevel * 0.12);
    personWrap.style.transform = `scale(${scale})`;

    if (mogLevel > 0) {
      moggerWrap.hidden = false;
      const mogScale = Math.min(1.22, 0.96 + (mogLevel - 1) * 0.06);
      moggerWrap.style.transform = `scale(${mogScale})`;
      personCaption.textContent = mogLevel >= 3 ? 'so tiny lol' : 'mogged';
    } else {
      moggerWrap.hidden = true;
      personCaption.textContent = '';
    }
  }

  function getPersonCenter() {
    const boxRect = stageBox.getBoundingClientRect();
    const imgRect = personImg.getBoundingClientRect();
    return {
      x: imgRect.left - boxRect.left + imgRect.width / 2,
      bottomY: imgRect.bottom - boxRect.top,
      midY: imgRect.top - boxRect.top + imgRect.height * 0.65,
      boxHeight: boxRect.height,
    };
  }

  // POOP BUTTON
  poopBtn.addEventListener('click', () => {
    poopCount += 1;
    updateCounter();
    playFart(true);
    playPlop();

    personWrap.classList.remove('squish');
    void personWrap.offsetWidth;
    personWrap.classList.add('squish');

    const pos = getPersonCenter();
    const poop = document.createElement('div');
    poop.className = 'poop-item';
    poop.textContent = '💩';

    const spreadX = (Math.random() - 0.5) * 140;
    const startX = pos.x - 18;
    const startY = Math.max(80, pos.bottomY - 46);
    const landY = pos.boxHeight - 48 - Math.min(poopCount * 2, 26) + (Math.random() - 0.5) * 12;

    poop.style.left = `${startX}px`;
    poop.style.top = `${startY}px`;
    poop.style.transform = 'scale(0.4)';
    fxLayer.appendChild(poop);

    requestAnimationFrame(() => {
      poop.style.top = `${landY}px`;
      poop.style.transform = `translateX(${spreadX}px) scale(${0.85 + Math.random() * 0.45}) rotate(${(Math.random() - 0.5) * 30}deg)`;
    });

    // Little "plop!" text
    const txt = document.createElement('div');
    txt.className = 'stink-text';
    txt.textContent = Math.random() > 0.5 ? 'plop!' : 'oops 💩';
    txt.style.left = `${startX + spreadX * 0.4}px`;
    txt.style.top = `${startY - 12}px`;
    fxLayer.appendChild(txt);
    setTimeout(() => txt.remove(), 1000);
  });

  // FART BUTTON
  fartBtn.addEventListener('click', () => {
    fartCount += 1;
    updateCounter();
    playFart(false);

    personWrap.classList.remove('jiggle');
    void personWrap.offsetWidth;
    personWrap.classList.add('jiggle');

    const pos = getPersonCenter();
    for (let i = 0; i < 3; i++) {
      const cloud = document.createElement('div');
      cloud.className = 'fart-cloud';
      cloud.textContent = '💨';
      cloud.style.left = `${pos.x - 15}px`;
      cloud.style.top = `${pos.midY + (Math.random() - 0.5) * 30}px`;
      const dir = Math.random() > 0.35 ? 1 : -1;
      cloud.style.setProperty('--fx', `${dir * (80 + Math.random() * 110)}px`);
      cloud.style.setProperty('--fy', `${-20 - Math.random() * 70}px`);
      fxLayer.appendChild(cloud);
      setTimeout(() => cloud.remove(), 1150);
    }

    const word = document.createElement('div');
    word.className = 'stink-text';
    word.textContent = fartWords[Math.floor(Math.random() * fartWords.length)];
    word.style.left = `${pos.x - 20}px`;
    word.style.top = `${pos.midY - 24}px`;
    fxLayer.appendChild(word);
    setTimeout(() => word.remove(), 1000);
  });

  // MOG HIM BUTTON
  mogBtn.addEventListener('click', () => {
    mogLevel += 1;
    playBoom();
    speechBubble.textContent = mogQuotes[(mogLevel - 1) % mogQuotes.length];
    updatePersonTransform();
    updateCounter();
  });

  // SPIN BUTTON
  spinBtn.addEventListener('click', () => {
    isSpinning = !isSpinning;
    playBoing();
    personWrap.classList.toggle('spinning', isSpinning);
    spinBtn.textContent = isSpinning ? 'stop spin' : 'spin 🌀';
  });

  // CLEAN UP / RESET
  resetBtn.addEventListener('click', () => {
    poopCount = 0;
    fartCount = 0;
    mogLevel = 0;
    isSpinning = false;
    personWrap.classList.remove('spinning', 'squish', 'jiggle');
    spinBtn.textContent = 'spin 🌀';
    fxLayer.innerHTML = '';
    updatePersonTransform();
    updateCounter();
  });

  // PIC SWITCHER + UPLOAD
  function renderPicButtons() {
    picRow.querySelectorAll('[data-pic]').forEach((b) => b.remove());
    const uploadLabel = picRow.querySelector('.upload-btn');

    pics.forEach((p, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `small-btn ${idx === currentPic ? 'active' : ''}`;
      btn.dataset.pic = String(idx);
      btn.textContent = p.label;
      btn.addEventListener('click', () => selectPic(idx));
      picRow.insertBefore(btn, uploadLabel);
    });
  }

  function selectPic(idx) {
    currentPic = idx;
    personImg.src = pics[idx].src;
    renderPicButtons();
  }

  fileInput.addEventListener('change', () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      pics.push({ label: `pic ${pics.length + 1}`, src: e.target.result });
      selectPic(pics.length - 1);
    };
    reader.readAsDataURL(file);
    fileInput.value = '';
  });

  // Start
  selectPic(0);
  updateCounter();
})();
