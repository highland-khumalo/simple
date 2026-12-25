// ============================================================
// Merry Christmas, Amber Shongwe — 3D Gift Box & Doves Experience
// Built with Three.js (ES Modules) + Pure Web Audio API
// ============================================================

const fallbackNotice = document.getElementById('fallback-notice');
const loaderEl = document.getElementById('loader');

// Dynamically import Three.js so we can show a graceful message if offline
let THREE, OrbitControls, EffectComposer, RenderPass, UnrealBloomPass, OutputPass;

try {
  const [threeMod, orbitMod, composerMod, renderMod, bloomMod, outputMod] = await Promise.all([
    import('three'),
    import('three/addons/controls/OrbitControls.js'),
    import('three/addons/postprocessing/EffectComposer.js'),
    import('three/addons/postprocessing/RenderPass.js'),
    import('three/addons/postprocessing/UnrealBloomPass.js'),
    import('three/addons/postprocessing/OutputPass.js'),
  ]);
  THREE = threeMod;
  OrbitControls = orbitMod.OrbitControls;
  EffectComposer = composerMod.EffectComposer;
  RenderPass = renderMod.RenderPass;
  UnrealBloomPass = bloomMod.UnrealBloomPass;
  OutputPass = outputMod.OutputPass;
} catch (err) {
  console.error('Failed to load Three.js modules:', err);
  loaderEl?.classList.add('done');
  if (fallbackNotice) fallbackNotice.hidden = false;
  throw err;
}

// ============================================================
// Floating Cards Content (Personalized for Amber Shongwe)
// ============================================================
const BLESSINGS = [
  {
    id: 'best-friend',
    category: 'Merry Christmas',
    title: 'To My #1 Best Friend',
    shortTitle: 'Best Friend',
    teaser: 'Keeping it real',
    symbol: '👑',
    glyph: 'crown',
    scripture: null,
    paragraphs: [
      'Merry Christmas, Thobza, thanks for being the best friend anyone could ask for and keeping life fun. Go enjoy your day and tell me everything when you come back from church! Don’t forget my letter. 🎄✨💌'
    ],
  },
  {
    id: 'evening-light',
    category: 'Evening Light',
    title: 'Walking in His Light',
    shortTitle: 'Evening Light',
    teaser: 'Zechariah 14:7 (KJV)',
    symbol: '✦',
    glyph: 'sun',
    scripture: {
      text: '“But it shall be one day which shall be known to the LORD, not day, nor night: but it shall come to pass, that at evening time it shall be light.”',
      ref: 'Zechariah 14:7 (KJV)',
    },
    paragraphs: [
      'His light will always guide your steps in every season. ✨🌅'
    ],
  },
  {
    id: 'just-facts',
    category: 'Objectively True',
    title: '7 Things That Are Just Facts',
    shortTitle: 'Just Facts',
    teaser: 'No arguing allowed',
    symbol: '◈',
    glyph: 'gem',
    scripture: null,
    paragraphs: [
      'You’re my #1 best friend, surpassing even Sbusiso 😂. You’re very important to me 💜. You’re funny, literally 😄. You might be one of the most beautiful girls I’ve ever seen (this might be an understatement) ✨. I smile every time I see your message 😊. Your music taste is perfection 🎶. The last one is a secret 🤫.'
    ],
  },
  {
    id: 'priestly-blessing',
    category: 'A Prayer For You',
    title: 'The Lord Bless Thee',
    shortTitle: 'His Blessing',
    teaser: 'Numbers 6:24–26 (KJV)',
    symbol: '🕊',
    glyph: 'dove',
    scripture: {
      text: '“The LORD bless thee, and keep thee: The LORD make his face shine upon thee, and be gracious unto thee: The LORD lift up his countenance upon thee, and give thee peace.”',
      ref: 'Numbers 6:24–26 (KJV)',
    },
    paragraphs: [
      'May God keep you safe in His grace, surround you with peace, and fill your new year with quiet joy. 🕊️🙏✨'
    ],
  },
  {
    id: 'christmas-pass',
    category: 'No Expiry Date',
    title: 'Official Christmas Pass',
    shortTitle: 'Christmas Pass',
    teaser: 'Redeem anytime',
    symbol: '★',
    glyph: 'star',
    scripture: null,
    paragraphs: [
      'You have 2 free dares and 1 free truth. Just say "POPOLOZE" to activate it. 😜🎯✨'
    ],
  },
  {
    id: 'expected-end',
    category: 'Always Remember',
    title: 'Peace & A Bright Future',
    shortTitle: 'Bright Future',
    teaser: 'Jeremiah 29:11 (KJV)',
    symbol: '✿',
    glyph: 'book',
    scripture: {
      text: '“For I know the thoughts that I think toward you, saith the LORD, thoughts of peace, and not of evil, to give you an expected end.”',
      ref: 'Jeremiah 29:11 (KJV)',
    },
    paragraphs: [
      'Never forget how valued you are and how bright your tomorrow is, Merry Christmas, Best Girl 😂! 🎄🌟💜'
    ],
  },
];

// ============================================================
// Gentle Celestial Harp / Music-Box Engine (Pure Web Audio API)
// ============================================================
class CelestialAudio {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.loopTimer = null;
    this.step = 0;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return true;
  }

  setEnabled(on) {
    this.enabled = on;
    if (on) {
      if (!this.ensureContext()) return;
      this.startAmbientLoop();
    } else {
      this.stopAmbientLoop();
    }
  }

  toggle() {
    this.setEnabled(!this.enabled);
    return this.enabled;
  }

  playTone(freq, startOffset = 0, duration = 2.2, volume = 0.08, type = 'sine') {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime + startOffset;
    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const overGain = this.ctx.createGain();
    overGain.gain.setValueAtTime(0.18, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(freq * 5, 3600), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.4, 420), now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    overtone.connect(overGain);
    overGain.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.05);
    overtone.stop(now + duration + 0.05);
  }

  playUnwrapFanfare() {
    if (!this.enabled && !this.ctx) return;
    if (!this.ensureContext()) return;
    const wasOff = !this.enabled;
    if (wasOff) this.enabled = true; // temporarily allow chime if triggered
    // Sparkling ascending Fmaj9 harp arpeggio
    const notes = [349.23, 440.0, 523.25, 659.25, 783.99, 880.0, 1046.5, 1318.51];
    notes.forEach((f, i) => {
      this.playTone(f, i * 0.09, 2.8, 0.055, 'sine');
    });
    // Gentle warm resolution chord
    [174.61, 261.63, 349.23, 440.0].forEach((f) => {
      this.playTone(f, 0.85, 3.8, 0.035, 'triangle');
    });
    if (wasOff) this.enabled = false;
  }

  playBurstChime() {
    if (!this.enabled) return;
    const shimmer = [659.25, 783.99, 987.77, 1174.66, 1318.51];
    shimmer.forEach((f, i) => {
      this.playTone(f, i * 0.055, 1.8, 0.04, 'sine');
    });
  }

  playCardChime() {
    if (!this.enabled) return;
    this.playTone(587.33, 0, 1.1, 0.04, 'sine');
    this.playTone(880.0, 0.08, 1.4, 0.032, 'sine');
  }

  startAmbientLoop() {
    this.stopAmbientLoop();
    // Gentle music-box arrangement of "Silent Night" in F major (3/4 time)
    const beat = 0.56;
    const N = {
      F3: 174.61, Bb3: 233.08, C4: 261.63, F4: 349.23, G4: 392.0, A4: 440.0, Bb4: 466.16,
      C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, Bb5: 932.33,
    };
    // [note, durationInBeats, optionalBassRoot]
    const melody = [
      [N.C5, 1.5, N.F3], [N.D5, 0.5], [N.C5, 1], [N.A4, 3, N.F3],
      [N.C5, 1.5, N.F3], [N.D5, 0.5], [N.C5, 1], [N.A4, 3, N.F3],
      [N.G5, 2, N.C4], [N.G5, 1], [N.E5, 3, N.C4],
      [N.F5, 2, N.F3], [N.F5, 1], [N.C5, 3, N.F3],
      [N.D5, 2, N.Bb3], [N.D5, 1], [N.F5, 1.5, N.Bb3], [N.E5, 0.5], [N.D5, 1],
      [N.C5, 1.5, N.F3], [N.D5, 0.5], [N.C5, 1], [N.A4, 3, N.F3],
      [N.D5, 2, N.Bb3], [N.D5, 1], [N.F5, 1.5, N.Bb3], [N.E5, 0.5], [N.D5, 1],
      [N.C5, 1.5, N.F3], [N.D5, 0.5], [N.C5, 1], [N.A4, 3, N.F3],
      [N.G5, 2, N.C4], [N.G5, 1], [N.Bb5, 1.5, N.C4], [N.G5, 0.5], [N.E5, 1],
      [N.F5, 3, N.F3], [N.A5, 3, N.F3],
      [N.F5, 1.5, N.F3], [N.C5, 0.5], [N.A4, 1],
      [N.C5, 1.5, N.C4], [N.Bb4, 0.5], [N.G4, 1],
      [N.F4, 4.5, N.F3],
    ];

    const playNote = () => {
      if (!this.enabled) return;
      const [freq, durBeats, bass] = melody[this.step % melody.length];
      const durSec = durBeats * beat;
      // Music-box melody note
      this.playTone(freq, 0, Math.min(durSec * 1.9, 2.8), 0.042, 'sine');
      // Soft accompanying bass warmth on measure starts
      if (bass) {
        this.playTone(bass, 0, 2.6, 0.022, 'triangle');
      }
      this.step++;
      this.loopTimer = window.setTimeout(playNote, durSec * 1000);
    };
    playNote();
  }

  stopAmbientLoop() {
    if (this.loopTimer) {
      window.clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
  }
}

const audio = new CelestialAudio();

// ============================================================
// Procedural Canvas Texture Helpers
// ============================================================
function createVelvetTexture(baseHex, highlightHex, size = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Rich radial shading simulating lush velvet pile
  const grad = ctx.createRadialGradient(size * 0.42, size * 0.35, size * 0.05, size * 0.5, size * 0.5, size * 0.78);
  grad.addColorStop(0, highlightHex);
  grad.addColorStop(0.55, baseHex);
  grad.addColorStop(1, '#240b42');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle fabric micro-grain
  const imgData = ctx.getImageData(0, 0, size, size);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * 14;
    d[i] = Math.min(255, Math.max(0, d[i] + n));
    d[i + 1] = Math.min(255, Math.max(0, d[i + 1] + n * 0.7));
    d[i + 2] = Math.min(255, Math.max(0, d[i + 2] + n * 1.1));
  }
  ctx.putImageData(imgData, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createGoldFoilTexture(size = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#fff2bf');
  grad.addColorStop(0.32, '#f4c86a');
  grad.addColorStop(0.55, '#d59a3f');
  grad.addColorStop(0.8, '#f8d784');
  grad.addColorStop(1, '#c98830');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Delicate satin sheen lines
  ctx.strokeStyle = 'rgba(255, 250, 224, 0.14)';
  ctx.lineWidth = 1;
  for (let y = 0; y < size; y += 3) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createGlowSpriteTexture(innerColor = 'rgba(255,244,210,1)', midColor = 'rgba(216,160,255,0.45)', outerColor = 'rgba(80,25,130,0)') {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  g.addColorStop(0, innerColor);
  g.addColorStop(0.28, midColor);
  g.addColorStop(1, outerColor);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCloudTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, size, size);

  const puffs = [
    [256, 280, 155, 0.34],
    [165, 295, 115, 0.28],
    [350, 290, 120, 0.28],
    [220, 215, 120, 0.32],
    [305, 225, 110, 0.3],
    [260, 260, 175, 0.22],
  ];
  for (const [x, y, r, a] of puffs) {
    const g = ctx.createRadialGradient(x, y - r * 0.15, r * 0.1, x, y, r);
    g.addColorStop(0, `rgba(255, 232, 210, ${a})`);
    g.addColorStop(0.45, `rgba(186, 134, 240, ${a * 0.72})`);
    g.addColorStop(1, 'rgba(65, 22, 110, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTitleTexture(mode = 'front') {
  const w = 1600;
  const h = 640;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, w, h);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (mode === 'halo') {
    // True elliptical radial vignette that reaches alpha 0 well before all 4 canvas edges
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(1, h / w);
    const r = w * 0.46;
    const g = ctx.createRadialGradient(0, 0, r * 0.05, 0, 0, r);
    g.addColorStop(0, 'rgba(18, 5, 36, 0.68)');
    g.addColorStop(0.55, 'rgba(24, 6, 48, 0.36)');
    g.addColorStop(1, 'rgba(18, 5, 36, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // Ornamental thin lines & star above
  ctx.strokeStyle = mode === 'depth' ? 'rgba(165, 98, 220, 0.45)' : 'rgba(244, 200, 106, 0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 280, 128);
  ctx.lineTo(w / 2 - 42, 128);
  ctx.moveTo(w / 2 + 42, 128);
  ctx.lineTo(w / 2 + 280, 128);
  ctx.stroke();

  if (mode === 'front') {
    // Central diamond star
    ctx.fillStyle = '#ffe9a8';
    ctx.shadowColor = 'rgba(255, 205, 110, 0.9)';
    ctx.shadowBlur = 18;
    drawDiamondStar(ctx, w / 2, 128, 18);
  }

  // Line 1: MERRY CHRISTMAS
  ctx.font = '600 72px "Cormorant Garamond", Georgia, serif';
  ctx.letterSpacing = '18px';
  if (mode === 'depth') {
    ctx.fillStyle = 'rgba(30, 8, 62, 0.96)';
    ctx.shadowBlur = 0;
  } else {
    const g1 = ctx.createLinearGradient(0, 160, 0, 240);
    g1.addColorStop(0, '#fff9df');
    g1.addColorStop(0.55, '#f6cf75');
    g1.addColorStop(1, '#d3973e');
    ctx.fillStyle = g1;
    ctx.shadowColor = 'rgba(20, 4, 42, 0.9)';
    ctx.shadowBlur = 22;
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(46, 12, 86, 0.65)';
    ctx.strokeText('MERRY CHRISTMAS', w / 2 + 8, 202);
  }
  ctx.fillText('MERRY CHRISTMAS', w / 2 + 8, 202);

  // Line 2: Amber Shongwe
  ctx.letterSpacing = '4px';
  ctx.font = '700 124px "Cinzel Decorative", "Cormorant Garamond", serif';
  if (mode === 'depth') {
    ctx.fillStyle = 'rgba(36, 10, 72, 0.98)';
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(244, 200, 106, 0.42)';
    ctx.lineWidth = 6;
    ctx.strokeText('Amber Shongwe', w / 2, 355);
  } else {
    const g2 = ctx.createLinearGradient(w * 0.15, 280, w * 0.85, 420);
    g2.addColorStop(0, '#fff6d8');
    g2.addColorStop(0.32, '#f8d784');
    g2.addColorStop(0.68, '#ffffff');
    g2.addColorStop(1, '#f4c86a');
    ctx.fillStyle = g2;
    ctx.shadowColor = 'rgba(24, 6, 48, 0.95)';
    ctx.shadowBlur = 28;
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(54, 16, 98, 0.72)';
    ctx.strokeText('Amber Shongwe', w / 2, 355);
  }
  ctx.fillText('Amber Shongwe', w / 2, 355);

  // Line 3: Subtitle
  if (mode === 'front') {
    ctx.shadowColor = 'rgba(18, 4, 38, 0.92)';
    ctx.shadowBlur = 16;
    ctx.letterSpacing = '7px';
    ctx.font = 'italic 600 44px "Cormorant Garamond", Georgia, serif';
    ctx.fillStyle = '#ffeec2';
    ctx.fillText('My #1 Best Friend  •  Always Blessed', w / 2, 476);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function drawDiamondStar(ctx, cx, cy, r) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx + r * 0.18, cy - r * 0.18, cx + r, cy);
  ctx.quadraticCurveTo(cx + r * 0.18, cy + r * 0.18, cx, cy + r);
  ctx.quadraticCurveTo(cx - r * 0.18, cy + r * 0.18, cx - r, cy);
  ctx.quadraticCurveTo(cx - r * 0.18, cy - r * 0.18, cx, cy - r);
  ctx.closePath();
  ctx.fill();
}

function drawCardGlyph(ctx, glyph, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = '#ffe399';
  ctx.fillStyle = 'rgba(255, 227, 153, 0.22)';
  ctx.lineWidth = 4.5;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(244, 200, 106, 0.75)';
  ctx.shadowBlur = 16;

  if (glyph === 'crown') {
    ctx.beginPath();
    ctx.moveTo(-s, s * 0.6);
    ctx.lineTo(-s * 1.12, -s * 0.35);
    ctx.lineTo(-s * 0.48, s * 0.08);
    ctx.lineTo(0, -s * 0.72);
    ctx.lineTo(s * 0.48, s * 0.08);
    ctx.lineTo(s * 1.12, -s * 0.35);
    ctx.lineTo(s, s * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (glyph === 'sun') {
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * s * 0.62, Math.sin(a) * s * 0.62);
      ctx.lineTo(Math.cos(a) * s * 0.96, Math.sin(a) * s * 0.96);
      ctx.stroke();
    }
  } else if (glyph === 'dove') {
    ctx.beginPath();
    ctx.moveTo(-s * 0.95, s * 0.15);
    ctx.quadraticCurveTo(-s * 0.2, -s * 0.85, s * 0.22, -s * 0.1);
    ctx.quadraticCurveTo(s * 0.68, -s * 0.62, s * 0.95, -s * 0.18);
    ctx.quadraticCurveTo(s * 0.48, s * 0.32, s * 0.1, s * 0.36);
    ctx.quadraticCurveTo(-s * 0.32, s * 0.72, -s * 0.95, s * 0.15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (glyph === 'gem') {
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.88);
    ctx.lineTo(s * 0.72, 0);
    ctx.lineTo(0, s * 0.88);
    ctx.lineTo(-s * 0.72, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.72, 0);
    ctx.lineTo(s * 0.72, 0);
    ctx.moveTo(0, -s * 0.88);
    ctx.lineTo(0, s * 0.88);
    ctx.stroke();
  } else if (glyph === 'star') {
    drawDiamondStar(ctx, 0, 0, s * 0.92);
    ctx.stroke();
  } else if (glyph === 'book') {
    // Open keepsake Bible
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.38);
    ctx.quadraticCurveTo(-s * 0.45, -s * 0.62, -s * 0.95, -s * 0.42);
    ctx.lineTo(-s * 0.95, s * 0.48);
    ctx.quadraticCurveTo(-s * 0.45, s * 0.28, 0, s * 0.56);
    ctx.quadraticCurveTo(s * 0.45, s * 0.28, s * 0.95, s * 0.48);
    ctx.lineTo(s * 0.95, -s * 0.42);
    ctx.quadraticCurveTo(s * 0.45, -s * 0.62, 0, -s * 0.38);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.38);
    ctx.lineTo(0, s * 0.56);
    ctx.stroke();
  }
  ctx.restore();
}

function createBlessingCardTexture(blessing) {
  const w = 512;
  const h = 660;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Rounded card silhouette
  const r = 42;
  const drawRoundRect = (x, y, rw, rh, rad) => {
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + rw - rad, y);
    ctx.quadraticCurveTo(x + rw, y, x + rw, y + rad);
    ctx.lineTo(x + rw, y + rh - rad);
    ctx.quadraticCurveTo(x + rw, y + rh, x + rw - rad, y + rh);
    ctx.lineTo(x + rad, y + rh);
    ctx.quadraticCurveTo(x, y + rh, x, y + rh - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  };

  drawRoundRect(10, 10, w - 20, h - 20, r);
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, 'rgba(72, 24, 128, 0.95)');
  bg.addColorStop(0.55, 'rgba(38, 12, 74, 0.96)');
  bg.addColorStop(1, 'rgba(26, 8, 52, 0.97)');
  ctx.fillStyle = bg;
  ctx.fill();

  // Warm top inner glow
  ctx.save();
  ctx.clip();
  const topGlow = ctx.createRadialGradient(w / 2, 160, 10, w / 2, 160, 260);
  topGlow.addColorStop(0, 'rgba(255, 210, 130, 0.25)');
  topGlow.addColorStop(0.5, 'rgba(168, 85, 247, 0.22)');
  topGlow.addColorStop(1, 'rgba(30, 10, 60, 0)');
  ctx.fillStyle = topGlow;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();

  // Outer metallic gold border
  drawRoundRect(14, 14, w - 28, h - 28, r - 2);
  const goldStroke = ctx.createLinearGradient(0, 0, w, h);
  goldStroke.addColorStop(0, '#fff3c4');
  goldStroke.addColorStop(0.5, '#f4c86a');
  goldStroke.addColorStop(1, '#c98830');
  ctx.strokeStyle = goldStroke;
  ctx.lineWidth = 6;
  ctx.stroke();

  // Inner delicate frame
  drawRoundRect(30, 30, w - 60, h - 60, r - 12);
  ctx.strokeStyle = 'rgba(244, 200, 106, 0.42)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Glyph badge circle
  ctx.beginPath();
  ctx.arc(w / 2, 195, 76, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(244, 200, 106, 0.12)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(244, 200, 106, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  drawCardGlyph(ctx, blessing.glyph, w / 2, 195, 42);

  // Title
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff5db';
  ctx.font = '700 44px "Cinzel Decorative", "Cormorant Garamond", serif';
  ctx.fillText(blessing.shortTitle, w / 2, 345);

  // Divider
  ctx.strokeStyle = 'rgba(244, 200, 106, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 90, 400);
  ctx.lineTo(w / 2 + 90, 400);
  ctx.stroke();

  // Teaser line
  ctx.font = 'italic 600 32px "Cormorant Garamond", Georgia, serif';
  ctx.fillStyle = '#e7d0ff';
  ctx.fillText(blessing.teaser, w / 2, 462);

  // Pill CTA at bottom
  drawRoundRect(w / 2 - 122, 535, 244, 60, 30);
  ctx.fillStyle = 'rgba(244, 200, 106, 0.2)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 232, 173, 0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#fff3c4';
  ctx.letterSpacing = '2px';
  ctx.fillText('TAP TO READ', w / 2, 566);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// ============================================================
// Scene, Camera, Renderer, Post-Processing
// ============================================================
const container = document.getElementById('scene-container');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x1f0a3a, 0.0135);

const isMobile = window.innerWidth < 760;
function getIdleCamPos(aspect = window.innerWidth / window.innerHeight) {
  const z = aspect < 0.85 ? 12.8 : aspect < 1.25 ? 10.6 : 9.4;
  return new THREE.Vector3(0, 2.3, z);
}
function getRevealCamPos(aspect = window.innerWidth / window.innerHeight) {
  const z = aspect < 0.85 ? 19.2 : aspect < 1.25 ? 16.4 : 14.6;
  return new THREE.Vector3(0, 2.85, z);
}

const camera = new THREE.PerspectiveCamera(
  isMobile ? 52 : 44,
  window.innerWidth / window.innerHeight,
  0.1,
  180
);
const IDLE_TARGET = new THREE.Vector3(0, -0.78, 0);
const REVEAL_TARGET = new THREE.Vector3(0, 1.55, 0);

camera.position.copy(getIdleCamPos());

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
renderer.shadowMap.enabled = false;
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = false;
controls.minDistance = 4.6;
controls.maxDistance = 24;
controls.minPolarAngle = 0.42;
controls.maxPolarAngle = Math.PI * 0.56;
controls.target.copy(IDLE_TARGET);

// Subtle cinematic bloom — high threshold so only stars & gold highlights softly glow
let composer = null;
try {
  composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.26, // strength
    0.45, // radius
    0.90  // threshold
  );
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());
} catch (err) {
  console.warn('Bloom disabled, using standard renderer:', err);
  composer = null;
}

// ============================================================
// Lighting (Deep Royal Purple Twilight + Warm Evening Amber Light)
// ============================================================
const hemiLight = new THREE.HemisphereLight(0xc9a0ff, 0x1b0734, 0.95);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xffe1b0, 1.85);
keyLight.position.set(5, 8, 6);
scene.add(keyLight);

const purpleRim = new THREE.DirectionalLight(0xa855f7, 1.25);
purpleRim.position.set(-7, 4, -5);
scene.add(purpleRim);

const eveningRim = new THREE.DirectionalLight(0xffa952, 0.85);
eveningRim.position.set(0, -1, -9);
scene.add(eveningRim);

const boxCoreLight = new THREE.PointLight(0xffcb6e, 0.65, 16, 1.8);
boxCoreLight.position.set(0, 0.9, 0);
scene.add(boxCoreLight);

// ============================================================
// Sky Dome Shader (Purple Zenith -> Lavender -> Amber Horizon)
// ============================================================
const skyUniforms = {
  uTime: { value: 0 },
  uGlowBoost: { value: 0 },
};

const skyGeo = new THREE.SphereGeometry(95, 40, 32);
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  uniforms: skyUniforms,
  vertexShader: `
    varying vec3 vWorldPos;
    void main() {
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorldPos = wp.xyz;
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform float uGlowBoost;
    varying vec3 vWorldPos;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    void main() {
      vec3 dir = normalize(vWorldPos);
      float h = dir.y;

      // TRUE linear RGB values so OutputPass sRGB conversion yields rich deep royal purple & sunset amber
      vec3 nadirColor = vec3(0.010, 0.002, 0.032);
      vec3 royalPurple = vec3(0.032, 0.006, 0.092);
      vec3 roseViolet = vec3(0.11, 0.018, 0.16);
      vec3 horizonAmber = vec3(0.42, 0.13, 0.055);
      vec3 zenithNight = vec3(0.008, 0.002, 0.026);

      // Smooth twilight + poetic golden "Evening Light" band right along the horizon
      vec3 col = mix(nadirColor, royalPurple, smoothstep(-0.55, -0.05, h));
      float horizonGlow = exp(-pow((h + 0.08) * 6.5, 2.0));
      col = mix(col, roseViolet, smoothstep(-0.22, 0.05, h) * (1.0 - smoothstep(0.05, 0.34, h)) * 0.78);
      col = mix(col, horizonAmber, horizonGlow * (0.58 + uGlowBoost * 0.16));
      col = mix(col, zenithNight, smoothstep(0.16, 0.82, h));

      // Subtle drifting royal violet nebula wisps
      float neb = noise(dir.xz * 2.8 + vec2(uTime * 0.018, -uTime * 0.012));
      float neb2 = noise(dir.zy * 3.6 - vec2(uTime * 0.01, uTime * 0.014));
      float nebMask = smoothstep(-0.08, 0.55, h) * (1.0 - smoothstep(0.55, 0.92, h));
      col += vec3(0.075, 0.015, 0.135) * neb * neb2 * nebMask * 0.95;

      // Soft warm directional evening sun glow low behind the scene
      float sunSpot = max(dot(dir, normalize(vec3(0.0, -0.06, -1.0))), 0.0);
      col += vec3(0.48, 0.19, 0.06) * pow(sunSpot, 10.0) * (0.42 + uGlowBoost * 0.18);

      gl_FragColor = vec4(col, 1.0);
    }
  `,
});
const skyDome = new THREE.Mesh(skyGeo, skyMat);
scene.add(skyDome);

// ============================================================
// Twinkling Starfield
// ============================================================
const starCount = 1500;
const starPositions = new Float32Array(starCount * 3);
const starColors = new Float32Array(starCount * 3);
const starSizes = new Float32Array(starCount);
const starPhases = new Float32Array(starCount);

const paletteStars = [
  new THREE.Color(0xffffff),
  new THREE.Color(0xfff0c4),
  new THREE.Color(0xe9d5ff),
  new THREE.Color(0xffcfa3),
  new THREE.Color(0xd8b4fe),
];

for (let i = 0; i < starCount; i++) {
  const rad = 28 + Math.random() * 52;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  starPositions[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
  starPositions[i * 3 + 1] = rad * Math.cos(phi) * 0.78 + 4;
  starPositions[i * 3 + 2] = rad * Math.sin(phi) * Math.sin(theta);

  const c = paletteStars[i % paletteStars.length];
  starColors[i * 3] = c.r;
  starColors[i * 3 + 1] = c.g;
  starColors[i * 3 + 2] = c.b;

  starSizes[i] = 1.0 + Math.random() * 3.4;
  starPhases[i] = Math.random() * Math.PI * 2;
}

const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
starGeo.setAttribute('aSize', new THREE.BufferAttribute(starSizes, 1));
starGeo.setAttribute('aPhase', new THREE.BufferAttribute(starPhases, 1));

const starUniforms = {
  uTime: { value: 0 },
  uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
};

const starMat = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  vertexColors: true,
  uniforms: starUniforms,
  vertexShader: `
    attribute float aSize;
    attribute float aPhase;
    uniform float uTime;
    uniform float uPixelRatio;
    varying vec3 vColor;
    varying float vTwinkle;
    void main() {
      vColor = color;
      vTwinkle = 0.55 + 0.45 * sin(uTime * 1.9 + aPhase);
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      gl_PointSize = aSize * uPixelRatio * (115.0 / -mv.z) * (0.8 + 0.3 * vTwinkle);
      gl_Position = projectionMatrix * mv;
    }
  `,
  fragmentShader: `
    varying vec3 vColor;
    varying float vTwinkle;
    void main() {
      float d = length(gl_PointCoord - vec2(0.5));
      if (d > 0.5) discard;
      float alpha = pow(1.0 - d * 2.0, 2.2) * vTwinkle;
      gl_FragColor = vec4(vColor, alpha);
    }
  `,
});
const starField = new THREE.Points(starGeo, starMat);
scene.add(starField);

// ============================================================
// Soft Lavender & Amber Dreamy Cloudscape
// ============================================================
const cloudTex = createCloudTexture();
const cloudGroup = new THREE.Group();
const clouds = [];

for (let i = 0; i < 20; i++) {
  const angle = (i / 20) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
  const dist = 12 + Math.random() * 19;
  const y = -3.4 - Math.random() * 3.6;
  const scale = 8.0 + Math.random() * 9.5;
  const tint = i % 3 === 0 ? 0xc07a60 : i % 2 === 0 ? 0x6b3299 : 0x4c1d7c;
  const mat = new THREE.SpriteMaterial({
    map: cloudTex,
    color: tint,
    transparent: true,
    opacity: 0.18 + Math.random() * 0.14,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.position.set(Math.cos(angle) * dist, y, Math.sin(angle) * dist);
  sprite.scale.set(scale * 1.45, scale * 0.72, 1);
  cloudGroup.add(sprite);
  clouds.push({
    sprite,
    baseAngle: angle,
    dist,
    baseY: y,
    speed: 0.012 + Math.random() * 0.014,
    phase: Math.random() * Math.PI * 2,
  });
}
scene.add(cloudGroup);

// ============================================================
// Ambient Floating Golden Dust Motes
// ============================================================
const moteCount = 240;
const motePos = new Float32Array(moteCount * 3);
const moteSpeed = new Float32Array(moteCount);
const motePhase = new Float32Array(moteCount);

for (let i = 0; i < moteCount; i++) {
  const rad = 1.6 + Math.random() * 11.5;
  const a = Math.random() * Math.PI * 2;
  motePos[i * 3] = Math.cos(a) * rad;
  motePos[i * 3 + 1] = -2.2 + Math.random() * 11.5;
  motePos[i * 3 + 2] = Math.sin(a) * rad;
  moteSpeed[i] = 0.22 + Math.random() * 0.55;
  motePhase[i] = Math.random() * Math.PI * 2;
}

const moteGeo = new THREE.BufferGeometry();
moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
const moteMat = new THREE.PointsMaterial({
  map: createGlowSpriteTexture('rgba(255,244,200,1)', 'rgba(244,196,110,0.65)', 'rgba(139,92,246,0)'),
  size: 0.22,
  transparent: true,
  opacity: 0.85,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
const motes = new THREE.Points(moteGeo, moteMat);
scene.add(motes);

// ============================================================
// Radiant Pillar of Light (Revealed on Unwrap)
// ============================================================
const beamUniforms = {
  uTime: { value: 0 },
  uIntensity: { value: 0 },
};

const beamGeo = new THREE.CylinderGeometry(3.4, 1.35, 28, 48, 1, true);
const beamMat = new THREE.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  side: THREE.DoubleSide,
  blending: THREE.AdditiveBlending,
  uniforms: beamUniforms,
  vertexShader: `
    varying vec2 vUv;
    varying vec3 vNormalDir;
    varying vec3 vViewDir;
    void main() {
      vUv = uv;
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vNormalDir = normalize(mat3(modelMatrix) * normal);
      vViewDir = normalize(cameraPosition - wp.xyz);
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform float uIntensity;
    varying vec2 vUv;
    varying vec3 vNormalDir;
    varying vec3 vViewDir;
    void main() {
      float edgeFade = pow(abs(dot(vNormalDir, vViewDir)), 1.65);
      float vFade = smoothstep(0.0, 0.14, vUv.y) * (1.0 - smoothstep(0.5, 1.0, vUv.y));
      float rays = 0.72 + 0.28 * sin(vUv.x * 28.0 + uTime * 0.8) * cos(vUv.y * 8.0 - uTime * 1.4);
      vec3 warmCore = vec3(0.82, 0.56, 0.22);
      vec3 violetAura = vec3(0.32, 0.14, 0.62);
      vec3 col = mix(warmCore, violetAura, smoothstep(0.08, 0.85, vUv.y));
      float alpha = edgeFade * vFade * rays * uIntensity * 0.18;
      gl_FragColor = vec4(col, alpha);
    }
  `,
});
const lightBeam = new THREE.Mesh(beamGeo, beamMat);
lightBeam.position.y = 13.4;
scene.add(lightBeam);

// Tighter bright inner beam core
function createStarOfBethlehemTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  // Soft outer golden-pearl halo
  const halo = ctx.createRadialGradient(cx, cy, 4, cx, cy, size * 0.44);
  halo.addColorStop(0, 'rgba(255, 252, 232, 0.95)');
  halo.addColorStop(0.18, 'rgba(255, 224, 148, 0.55)');
  halo.addColorStop(0.45, 'rgba(196, 145, 255, 0.16)');
  halo.addColorStop(1, 'rgba(80, 20, 140, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, size, size);

  // Elegant elongated vertical + horizontal 4-point star rays
  ctx.save();
  ctx.translate(cx, cy);
  const drawRay = (rx, ry, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -ry);
    ctx.quadraticCurveTo(rx * 0.18, -rx * 0.18, rx, 0);
    ctx.quadraticCurveTo(rx * 0.18, rx * 0.18, 0, ry);
    ctx.quadraticCurveTo(-rx * 0.18, rx * 0.18, -rx, 0);
    ctx.quadraticCurveTo(-rx * 0.18, -rx * 0.18, 0, -ry);
    ctx.closePath();
    ctx.fill();
  };
  // Long soft Bethlehem vertical ray
  drawRay(18, 228, 'rgba(255, 236, 178, 0.85)');
  // Wide horizontal ray
  drawRay(178, 16, 'rgba(255, 238, 186, 0.8)');
  // Delicate diagonal secondary sparkles
  ctx.rotate(Math.PI / 4);
  drawRay(96, 10, 'rgba(255, 245, 214, 0.6)');
  drawRay(10, 96, 'rgba(255, 245, 214, 0.6)');
  ctx.restore();

  // Crisp bright core
  const core = ctx.createRadialGradient(cx, cy, 2, cx, cy, 28);
  core.addColorStop(0, 'rgba(255, 255, 255, 1)');
  core.addColorStop(0.6, 'rgba(255, 240, 188, 0.85)');
  core.addColorStop(1, 'rgba(255, 220, 130, 0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(cx, cy, 28, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGiftTagTexture() {
  const w = 320;
  const h = 160;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Royal purple & gold rounded tag
  ctx.fillStyle = '#2d0e52';
  ctx.strokeStyle = '#f4c86a';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(10, 10, w - 20, h - 20, 26);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffeec2';
  ctx.font = '700 44px "Cinzel Decorative", "Cormorant Garamond", serif';
  ctx.fillText('DEC 25', w / 2, h / 2 - 12);
  ctx.font = 'italic 600 28px "Cormorant Garamond", Georgia, serif';
  ctx.fillStyle = '#e9d5ff';
  ctx.fillText('For Amber', w / 2, h / 2 + 34);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

const innerBeamGeo = new THREE.CylinderGeometry(0.95, 0.55, 18, 32, 1, true);
const innerBeamMat = beamMat.clone();
innerBeamMat.uniforms = beamUniforms;
const innerBeam = new THREE.Mesh(innerBeamGeo, innerBeamMat);
innerBeam.position.y = 8.4;
scene.add(innerBeam);

// Star of Bethlehem glowing high above the pillar of light
const bethlehemStar = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: createStarOfBethlehemTexture(),
    transparent: true,
    opacity: 0.96,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
);
bethlehemStar.position.set(0, 6.25, -2.5);
bethlehemStar.scale.set(3.2, 3.2, 1);
scene.add(bethlehemStar);

// Subtle pedestal halo ring underneath the floating gift box
const baseHaloGeo = new THREE.RingGeometry(2.1, 2.26, 72);
const baseHaloMat = new THREE.MeshBasicMaterial({
  color: 0xf4c86a,
  transparent: true,
  opacity: 0.45,
  side: THREE.DoubleSide,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const baseHalo = new THREE.Mesh(baseHaloGeo, baseHaloMat);
baseHalo.rotation.x = -Math.PI / 2;
baseHalo.position.y = -1.65;
scene.add(baseHalo);

// Subtle twinkling golden & pearl fairy lights orbiting the base halo ring
const fairyLightGroup = new THREE.Group();
fairyLightGroup.position.y = -1.62;
scene.add(fairyLightGroup);

const fairyLights = [];
const FAIRY_COUNT = 16;
const fairyTex = createGlowSpriteTexture('rgba(255,250,224,1)', 'rgba(244,200,106,0.72)', 'rgba(139,92,246,0)');
for (let i = 0; i < FAIRY_COUNT; i++) {
  const a = (i / FAIRY_COUNT) * Math.PI * 2;
  const r = 2.18;
  const isGold = i % 2 === 0;
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: fairyTex,
      color: isGold ? 0xffe49c : 0xe9d5ff,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  sp.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
  sp.scale.setScalar(0.36);
  fairyLightGroup.add(sp);
  fairyLights.push({ sprite: sp, phase: i * 0.75 });
}

const baseGlowSprite = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: createGlowSpriteTexture('rgba(255,205,115,0.42)', 'rgba(139,62,220,0.22)', 'rgba(40,8,80,0)'),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
);
baseGlowSprite.scale.set(7.6, 3.2, 1);
baseGlowSprite.position.y = -0.35;
scene.add(baseGlowSprite);

// ============================================================
// Luxury Royal Purple & Gold 3D Gift Box
// ============================================================
const velvetTex = createVelvetTexture('#5b21a3', '#8b46d9', 512);
const velvetDarkTex = createVelvetTexture('#43167c', '#6e2ec0', 512);
const goldFoilTex = createGoldFoilTexture(256);

const velvetMat = new THREE.MeshStandardMaterial({
  map: velvetTex,
  roughness: 0.62,
  metalness: 0.14,
});

const velvetLidMat = new THREE.MeshStandardMaterial({
  map: velvetDarkTex,
  roughness: 0.56,
  metalness: 0.16,
});

const goldMat = new THREE.MeshStandardMaterial({
  map: goldFoilTex,
  color: 0xffdf8d,
  roughness: 0.24,
  metalness: 0.86,
  emissive: 0x5c3806,
  emissiveIntensity: 0.22,
});

const innerGlowMat = new THREE.MeshBasicMaterial({
  color: 0xfff0c2,
  transparent: true,
  opacity: 0.9,
});

const giftGroup = new THREE.Group();
scene.add(giftGroup);

// Clickable bounding helper mesh for smooth raycasting
const boxCollider = new THREE.Mesh(
  new THREE.BoxGeometry(3.1, 3.0, 3.1),
  new THREE.MeshBasicMaterial({ visible: false })
);
boxCollider.position.y = 0.2;
giftGroup.add(boxCollider);

// --- Base (hollow-feel constructed from outer walls + glowing satin inner liner) ---
const boxBase = new THREE.Group();
giftGroup.add(boxBase);

const BOX_W = 2.5;
const BOX_H = 1.95;
const WALL_T = 0.11;

// Floor
const floorMesh = new THREE.Mesh(new THREE.BoxGeometry(BOX_W, WALL_T, BOX_W), velvetMat);
floorMesh.position.y = -BOX_H / 2 + WALL_T / 2;
boxBase.add(floorMesh);

// 4 velvet outer walls
const wallSpecs = [
  { pos: [0, 0, BOX_W / 2 - WALL_T / 2], size: [BOX_W, BOX_H, WALL_T] },
  { pos: [0, 0, -BOX_W / 2 + WALL_T / 2], size: [BOX_W, BOX_H, WALL_T] },
  { pos: [BOX_W / 2 - WALL_T / 2, 0, 0], size: [WALL_T, BOX_H, BOX_W - WALL_T * 2] },
  { pos: [-BOX_W / 2 + WALL_T / 2, 0, 0], size: [WALL_T, BOX_H, BOX_W - WALL_T * 2] },
];
for (const s of wallSpecs) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(...s.size), velvetMat);
  m.position.set(...s.pos);
  boxBase.add(m);
}

// Golden satin inner liner so opening reveals a radiant interior
const innerLinerMat = new THREE.MeshStandardMaterial({
  color: 0xffd98a,
  emissive: 0xffb347,
  emissiveIntensity: 0.45,
  roughness: 0.35,
  metalness: 0.55,
  side: THREE.BackSide,
});
const innerLiner = new THREE.Mesh(
  new THREE.BoxGeometry(BOX_W - WALL_T * 2.1, BOX_H - 0.12, BOX_W - WALL_T * 2.1),
  innerLinerMat
);
innerLiner.position.y = 0.04;
boxBase.add(innerLiner);

// Gold trim bands around bottom and top of box base
const bottomTrim = new THREE.Mesh(new THREE.BoxGeometry(BOX_W + 0.05, 0.1, BOX_W + 0.05), goldMat);
bottomTrim.position.y = -BOX_H / 2 + 0.05;
boxBase.add(bottomTrim);

const topTrim = new THREE.Mesh(new THREE.BoxGeometry(BOX_W + 0.04, 0.06, BOX_W + 0.04), goldMat);
topTrim.position.y = BOX_H / 2 - 0.03;
boxBase.add(topTrim);

// 4 vertical gold corner pillars
for (const sx of [-1, 1]) {
  for (const sz of [-1, 1]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.07, BOX_H + 0.01, 0.07), goldMat);
    strip.position.set(sx * (BOX_W / 2 + 0.01), 0, sz * (BOX_W / 2 + 0.01));
    boxBase.add(strip);
  }
}

// Glowing energy core hidden inside the box
const coreOrb = new THREE.Mesh(new THREE.SphereGeometry(0.58, 28, 24), innerGlowMat);
coreOrb.position.y = 0.15;
coreOrb.scale.setScalar(0.55);
boxBase.add(coreOrb);

const coreGlowSprite = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: createGlowSpriteTexture('rgba(255,250,228,1)', 'rgba(255,196,100,0.72)', 'rgba(168,85,247,0)'),
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
);
coreGlowSprite.position.y = 0.95;
coreGlowSprite.scale.set(4.6, 4.6, 1);
boxBase.add(coreGlowSprite);

// --- Side Ribbons (peel outward when unwrapped!) ---
const sideRibbons = [];
const sideRibbonConfigs = [
  { pos: [0, 0, BOX_W / 2 + 0.035], size: [0.34, BOX_H + 0.06, 0.04], dir: new THREE.Vector3(0, 0, 1), rotAxis: 'x', rotSign: 1 },
  { pos: [0, 0, -BOX_W / 2 - 0.035], size: [0.34, BOX_H + 0.06, 0.04], dir: new THREE.Vector3(0, 0, -1), rotAxis: 'x', rotSign: -1 },
  { pos: [BOX_W / 2 + 0.035, 0, 0], size: [0.04, BOX_H + 0.06, 0.34], dir: new THREE.Vector3(1, 0, 0), rotAxis: 'z', rotSign: -1 },
  { pos: [-BOX_W / 2 - 0.035, 0, 0], size: [0.04, BOX_H + 0.06, 0.34], dir: new THREE.Vector3(-1, 0, 0), rotAxis: 'z', rotSign: 1 },
];

for (const cfg of sideRibbonConfigs) {
  const pivot = new THREE.Group();
  // Pivot at bottom edge so it peels outward gracefully
  pivot.position.set(cfg.pos[0], -BOX_H / 2, cfg.pos[2]);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...cfg.size), goldMat);
  mesh.position.y = BOX_H / 2;
  pivot.add(mesh);
  boxBase.add(pivot);
  sideRibbons.push({ pivot, basePos: pivot.position.clone(), ...cfg });
}

// --- Gift Box Lid ---
const boxLid = new THREE.Group();
const LID_REST_Y = BOX_H / 2 + 0.14;
boxLid.position.y = LID_REST_Y;
giftGroup.add(boxLid);

const LID_W = 2.72;
const LID_H = 0.5;
const lidTop = new THREE.Mesh(new THREE.BoxGeometry(LID_W, LID_H, LID_W), velvetLidMat);
boxLid.add(lidTop);

const lidTrim = new THREE.Mesh(new THREE.BoxGeometry(LID_W + 0.05, 0.08, LID_W + 0.05), goldMat);
lidTrim.position.y = -LID_H / 2 + 0.04;
boxLid.add(lidTrim);

// Cross ribbons on lid
const lidRibX = new THREE.Mesh(new THREE.BoxGeometry(LID_W + 0.07, LID_H + 0.05, 0.36), goldMat);
lidRibX.position.y = 0.015;
boxLid.add(lidRibX);

const lidRibZ = new THREE.Mesh(new THREE.BoxGeometry(0.36, LID_H + 0.05, LID_W + 0.07), goldMat);
lidRibZ.position.y = 0.015;
boxLid.add(lidRibZ);

// --- Sculpted 3D Golden Bow on Top of Lid ---
const bowGroup = new THREE.Group();
const BOW_REST_Y = LID_H / 2 + 0.03;
bowGroup.position.y = BOW_REST_Y;
boxLid.add(bowGroup);

// Central faceted satin knot
const knotMesh = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 20), goldMat);
knotMesh.scale.set(1.08, 0.82, 1.08);
knotMesh.position.y = 0.12;
bowGroup.add(knotMesh);

// 6 silky sculpted loops
const loopCount = 6;
for (let i = 0; i < loopCount; i++) {
  const angle = (i / loopCount) * Math.PI * 2;
  const reach = i % 2 === 0 ? 0.92 : 0.72;
  const height = i % 2 === 0 ? 0.62 : 0.48;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.08, 0),
    new THREE.Vector3(reach * 0.55, height, 0.12),
    new THREE.Vector3(reach, height * 0.42, 0),
    new THREE.Vector3(reach * 0.52, 0.06, -0.1),
    new THREE.Vector3(0, 0.08, 0),
  ]);
  const geo = new THREE.TubeGeometry(curve, 28, 0.115, 10, false);
  const loopMesh = new THREE.Mesh(geo, goldMat);
  loopMesh.rotation.y = angle;
  bowGroup.add(loopMesh);
}

// 2 gracefully curled ribbon tails draped over the lid
for (const side of [-1, 1]) {
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.08, side * 0.08),
    new THREE.Vector3(side * 0.45, 0.05, 0.48),
    new THREE.Vector3(side * 0.78, 0.04, 0.92),
    new THREE.Vector3(side * 0.98, 0.02, 1.24),
  ]);
  const tailGeo = new THREE.TubeGeometry(tailCurve, 22, 0.075, 8, false);
  const tailMesh = new THREE.Mesh(tailGeo, goldMat);
  bowGroup.add(tailMesh);
}

// Small festive "DEC 25 / For Amber" gold-rimmed gift tags on opposite sides of the lid so always visible as box turns
const giftTagTex = createGiftTagTexture();
const giftTagMat = new THREE.MeshBasicMaterial({
  map: giftTagTex,
  side: THREE.DoubleSide,
});
const giftTagGeo = new THREE.PlaneGeometry(0.92, 0.46);
for (const side of [1, -1]) {
  const giftTag = new THREE.Mesh(giftTagGeo, giftTagMat);
  giftTag.position.set(side * 0.62, 0.02, side * (LID_W / 2 + 0.08));
  giftTag.rotation.set(-0.14 * side, side === 1 ? 0.14 : Math.PI + 0.14, -0.06 * side);
  boxLid.add(giftTag);
}

// ============================================================
// 7 Sculpted Graceful 3D White Doves (Flapping Wings!)
// ============================================================
const doveMat = new THREE.MeshStandardMaterial({
  color: 0xfffaf6,
  roughness: 0.42,
  metalness: 0.06,
  emissive: 0xffe4c4,
  emissiveIntensity: 0.34,
  side: THREE.DoubleSide,
});

const beakMat = new THREE.MeshStandardMaterial({
  color: 0xf4b956,
  roughness: 0.35,
  metalness: 0.2,
});

function createWingGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.24, 0.12, 0.56, 0.24, 0.88, 0.14);
  shape.bezierCurveTo(1.06, 0.07, 1.18, -0.04, 1.12, -0.14);
  shape.bezierCurveTo(0.95, -0.22, 0.76, -0.18, 0.62, -0.22);
  shape.bezierCurveTo(0.42, -0.28, 0.22, -0.18, 0, -0.18);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.028,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 2,
  });
  geo.rotateX(Math.PI / 2);
  return geo;
}

const sharedWingGeo = createWingGeometry();

const tailShape = new THREE.Shape();
tailShape.moveTo(0, 0);
tailShape.lineTo(0.24, -0.44);
tailShape.quadraticCurveTo(0, -0.54, -0.24, -0.44);
tailShape.closePath();
const sharedTailGeo = new THREE.ExtrudeGeometry(tailShape, {
  depth: 0.022,
  bevelEnabled: true,
  bevelThickness: 0.008,
  bevelSize: 0.008,
  bevelSegments: 1,
});
sharedTailGeo.rotateX(-Math.PI / 2);

function createDoveMesh() {
  const root = new THREE.Group();

  // Streamlined body
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), doveMat);
  body.scale.set(0.88, 0.72, 1.72);
  root.add(body);

  // Chest & neck rising softly forward
  const neck = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), doveMat);
  neck.position.set(0, 0.08, 0.24);
  neck.scale.set(0.9, 1.15, 0.95);
  root.add(neck);

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 10), doveMat);
  head.position.set(0, 0.16, 0.34);
  root.add(head);

  // Beak
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.1, 8), beakMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.155, 0.46);
  root.add(beak);

  // Fanned tail
  const tail = new THREE.Mesh(sharedTailGeo, doveMat);
  tail.position.set(0, 0.02, -0.24);
  tail.rotation.x = 0.14;
  root.add(tail);

  // Articulated left & right wing pivots
  const rightWingPivot = new THREE.Group();
  rightWingPivot.position.set(0.08, 0.05, 0.06);
  const rightWing = new THREE.Mesh(sharedWingGeo, doveMat);
  rightWingPivot.add(rightWing);
  root.add(rightWingPivot);

  const leftWingPivot = new THREE.Group();
  leftWingPivot.position.set(-0.08, 0.05, 0.06);
  const leftWing = new THREE.Mesh(sharedWingGeo, doveMat);
  leftWing.scale.x = -1;
  leftWingPivot.add(leftWing);
  root.add(leftWingPivot);

  return { root, leftWingPivot, rightWingPivot };
}

const doves = [];
const DOVE_COUNT = 7; // Seven graceful white doves
for (let i = 0; i < DOVE_COUNT; i++) {
  const dove = createDoveMesh();
  dove.root.visible = false;
  dove.root.scale.setScalar(0.15);
  scene.add(dove.root);
  doves.push({
    ...dove,
    index: i,
    delay: 0.55 + i * 0.14,
    orbitRadius: 2.6 + (i % 3) * 0.95,
    targetHeight: 4.35 + (i % 4) * 0.72,
    baseAngle: (i / DOVE_COUNT) * Math.PI * 2,
    orbitSpeed: 0.42 + (i % 3) * 0.08,
    flapSpeed: 6.8 + (i % 3) * 0.7,
    phase: Math.random() * Math.PI * 2,
  });
}

// ============================================================
// Shimmering 3D Confetti Fountain (Purple, Lavender, Gold, Pearl)
// ============================================================
const CONFETTI_COUNT = 460;
const confettiGeo = new THREE.PlaneGeometry(0.14, 0.28);
const confettiMat = new THREE.MeshStandardMaterial({
  roughness: 0.28,
  metalness: 0.65,
  side: THREE.DoubleSide,
  emissive: 0x26103d,
  emissiveIntensity: 0.25,
});
const confettiMesh = new THREE.InstancedMesh(confettiGeo, confettiMat, CONFETTI_COUNT);
confettiMesh.visible = false;

const confettiColors = [
  new THREE.Color(0xf4c86a), // champagne gold
  new THREE.Color(0xc084fc), // bright lavender
  new THREE.Color(0x9333ea), // royal purple
  new THREE.Color(0xfff5dc), // pearl cream
  new THREE.Color(0xffbe6b), // warm amber
  new THREE.Color(0xe9d5ff), // pale lilac
];

const confettiData = [];
const dummy = new THREE.Object3D();

for (let i = 0; i < CONFETTI_COUNT; i++) {
  confettiMesh.setColorAt(i, confettiColors[i % confettiColors.length]);
  confettiData.push({
    pos: new THREE.Vector3(),
    vel: new THREE.Vector3(),
    rot: new THREE.Euler(),
    rotVel: new THREE.Vector3(),
    scale: 0.6 + Math.random() * 0.9,
    active: false,
    life: 0,
    maxLife: 4.5 + Math.random() * 3.5,
  });
}
confettiMesh.instanceColor.needsUpdate = true;
scene.add(confettiMesh);

function spawnConfettiBurst(originY = 1.0, strength = 1.0, startIndex = 0, count = CONFETTI_COUNT) {
  confettiMesh.visible = true;
  for (let i = 0; i < count; i++) {
    const idx = (startIndex + i) % CONFETTI_COUNT;
    const c = confettiData[idx];
    const angle = Math.random() * Math.PI * 2;
    const spread = (0.7 + Math.random() * 4.4) * strength;
    c.pos.set(
      (Math.random() - 0.5) * 0.9,
      originY + Math.random() * 0.35,
      (Math.random() - 0.5) * 0.9
    );
    c.vel.set(
      Math.cos(angle) * spread,
      (4.8 + Math.random() * 6.4) * strength,
      Math.sin(angle) * spread
    );
    c.rot.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    c.rotVel.set(
      (Math.random() - 0.5) * 7.5,
      (Math.random() - 0.5) * 7.5,
      (Math.random() - 0.5) * 7.5
    );
    c.life = 0;
    c.maxLife = 5.5 + Math.random() * 4.0;
    c.active = true;
  }
}

// ============================================================
// Floating 3D "Merry Christmas Amber Shongwe" Centerpiece
// (Built with stacked layered planes for genuine 3D depth!)
// ============================================================
const titleGroup = new THREE.Group();
titleGroup.position.set(0, 3.85, 0);
titleGroup.scale.setScalar(0.001);
titleGroup.visible = false;
scene.add(titleGroup);

let titleHaloPlane = null;
let titleDepthPlanes = [];
let titleFrontPlane = null;

function buildTitleTextures() {
  // Dispose previous textures if rebuilt after webfont loads
  const old = [titleHaloPlane, titleFrontPlane, ...titleDepthPlanes].filter(Boolean);
  for (const m of old) {
    m.material.map?.dispose();
    m.material.dispose();
    titleGroup.remove(m);
  }
  titleDepthPlanes = [];

  const titleW = isMobile ? 6.6 : 7.8;
  const titleH = titleW * 0.4;
  const planeGeo = new THREE.PlaneGeometry(titleW, titleH);

  // Back soft dark-violet vignette so gold typography pops crisply over the light pillar
  const haloTex = createTitleTexture('halo');
  titleHaloPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(titleW * 1.12, titleH * 1.18),
    new THREE.MeshBasicMaterial({
      map: haloTex,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  titleHaloPlane.position.z = -0.24;
  titleGroup.add(titleHaloPlane);

  // 4 thin extruded-style royal purple depth layers
  const depthTex = createTitleTexture('depth');
  for (let i = 1; i <= 4; i++) {
    const dm = new THREE.Mesh(
      planeGeo,
      new THREE.MeshBasicMaterial({
        map: depthTex,
        transparent: true,
        opacity: 0.72 - i * 0.1,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    dm.position.z = -i * 0.036;
    titleGroup.add(dm);
    titleDepthPlanes.push(dm);
  }

  // Luminous crisp front layer
  const frontTex = createTitleTexture('front');
  titleFrontPlane = new THREE.Mesh(
    planeGeo,
    new THREE.MeshBasicMaterial({
      map: frontTex,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  titleFrontPlane.position.z = 0.01;
  titleGroup.add(titleFrontPlane);
}

// Delicate tilted golden orbital rings framing Amber's name
const orbitalRingsGroup = new THREE.Group();
orbitalRingsGroup.position.set(0, 3.65, 0);
orbitalRingsGroup.scale.setScalar(0.001);
orbitalRingsGroup.visible = false;
scene.add(orbitalRingsGroup);

const ring1 = new THREE.Mesh(
  new THREE.TorusGeometry(4.45, 0.022, 10, 96),
  new THREE.MeshBasicMaterial({ color: 0xf4c86a, transparent: true, opacity: 0.55 })
);
ring1.rotation.set(Math.PI * 0.43, 0.18, 0.12);
orbitalRingsGroup.add(ring1);

const ring2 = new THREE.Mesh(
  new THREE.TorusGeometry(5.15, 0.016, 10, 96),
  new THREE.MeshBasicMaterial({ color: 0xd8b4fe, transparent: true, opacity: 0.42 })
);
ring2.rotation.set(Math.PI * 0.57, -0.25, -0.15);
orbitalRingsGroup.add(ring2);

// Little glowing jewel pearls riding on ring1
for (let i = 0; i < 6; i++) {
  const a = (i / 6) * Math.PI * 2;
  const gem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.11, 0),
    new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xfff2c2 : 0xe9d5ff })
  );
  gem.position.set(Math.cos(a) * 4.45, Math.sin(a) * 4.45, 0);
  ring1.add(gem);
}

// ============================================================
// 6 Orbiting Interactive Blessing Cards
// ============================================================
const cardsGroup = new THREE.Group();
cardsGroup.visible = false;
scene.add(cardsGroup);

const cardObjects = [];
const CARD_ORBIT_R = isMobile ? 4.35 : 5.1;
const CARD_W = 1.48;
const CARD_H = 1.9;
const cardPlaneGeo = new THREE.PlaneGeometry(CARD_W, CARD_H);
const cardBackGeo = new THREE.PlaneGeometry(CARD_W + 0.05, CARD_H + 0.05);

function buildBlessingCards() {
  for (const co of cardObjects) {
    co.front.material.map?.dispose();
    co.front.material.dispose();
    cardsGroup.remove(co.group);
  }
  cardObjects.length = 0;

  BLESSINGS.forEach((blessing, idx) => {
    const group = new THREE.Group();
    const tex = createBlessingCardTexture(blessing);
    const front = new THREE.Mesh(
      cardPlaneGeo,
      new THREE.MeshBasicMaterial({
        map: tex,
        transparent: false,
        alphaTest: 0.45,
        side: THREE.FrontSide,
      })
    );
    front.userData = { cardIndex: idx };

    // Rich royal purple & gold backing when viewed from behind
    const back = new THREE.Mesh(
      cardBackGeo,
      new THREE.MeshStandardMaterial({
        color: 0x3b126e,
        emissive: 0x26094d,
        emissiveIntensity: 0.45,
        roughness: 0.4,
        metalness: 0.45,
        side: THREE.BackSide,
      })
    );
    back.position.z = -0.02;

    // Subtle soft glow behind card on hover
    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createGlowSpriteTexture('rgba(255,220,130,0.45)', 'rgba(168,85,247,0.28)', 'rgba(60,15,100,0)'),
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    glow.scale.set(2.3, 2.75, 1);
    glow.position.z = -0.05;

    group.add(glow);
    group.add(back);
    group.add(front);
    group.scale.setScalar(0.001);
    cardsGroup.add(group);

    cardObjects.push({
      group,
      front,
      glow,
      blessing,
      index: idx,
      baseAngle: (idx / BLESSINGS.length) * Math.PI * 2,
      yOffset: 1.55 + Math.sin(idx * 1.45) * 0.48,
      hoverScale: 1,
    });
  });
}

// ============================================================
// State Machine & Animation Control
// ============================================================
// state: 'idle' | 'unwrapping' | 'revealed'
let state = 'idle';
let unwrapElapsed = 0;
let hoveredGift = false;
let hoveredCardIdx = -1;
let cardOrbitAngle = 0;
let isDraggingCamera = false;
let cameraTransition = null;

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}
function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}
function clamp01(t) {
  return Math.max(0, Math.min(1, t));
}

// DOM Elements
const introOverlay = document.getElementById('intro-overlay');
const celebrationHud = document.getElementById('celebration-hud');
const unwrapBtn = document.getElementById('unwrap-btn');
const audioToggle = document.getElementById('audio-toggle');
const cardsBtn = document.getElementById('cards-btn');
const sparkleBtn = document.getElementById('sparkle-btn');
const replayBtn = document.getElementById('replay-btn');

const modal = document.getElementById('card-modal');
const modalClose = document.getElementById('modal-close');
const modalPrev = document.getElementById('modal-prev');
const modalNext = document.getElementById('modal-next');
const modalDots = document.getElementById('modal-dots');
const modalCategory = document.getElementById('modal-category');
const modalTitle = document.getElementById('modal-title');
const modalIcon = document.getElementById('modal-icon');
const modalScripture = document.getElementById('modal-scripture');
const modalVerseText = document.getElementById('modal-verse-text');
const modalVerseRef = document.getElementById('modal-verse-ref');
const modalBody = document.getElementById('modal-body');

let activeCardIndex = 0;

// Build dot indicators
BLESSINGS.forEach((_, idx) => {
  const dot = document.createElement('span');
  dot.className = 'modal-dot';
  modalDots.appendChild(dot);
});

function openBlessingModal(index) {
  activeCardIndex = (index + BLESSINGS.length) % BLESSINGS.length;
  const b = BLESSINGS[activeCardIndex];

  modalCategory.textContent = b.category;
  modalTitle.textContent = b.title;
  modalIcon.textContent = b.symbol;

  if (b.scripture) {
    modalScripture.hidden = false;
    modalVerseText.textContent = b.scripture.text;
    modalVerseRef.textContent = b.scripture.ref;
  } else {
    modalScripture.hidden = true;
  }

  let html = b.paragraphs.map((p) => `<p>${p}</p>`).join('');
  if (b.list) {
    html += `<ul>${b.list.map((item) => `<li>${item}</li>`).join('')}</ul>`;
  }
  modalBody.innerHTML = html;

  [...modalDots.children].forEach((dot, i) => {
    dot.classList.toggle('active', i === activeCardIndex);
  });

  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  audio.playCardChime();
}

function closeBlessingModal() {
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}

function triggerUnwrap() {
  if (state !== 'idle') return;
  state = 'unwrapping';
  unwrapElapsed = 0;

  introOverlay.classList.add('hidden');
  document.body.style.cursor = 'default';

  // Gently enable harp audio on first unwrap click (clear user gesture)
  if (!audio.enabled) {
    audio.setEnabled(true);
    audioToggle.setAttribute('aria-pressed', 'true');
  }
  audio.playUnwrapFanfare();

  // Smooth camera pullback so full pillar of light, doves, title & cards frame nicely
  cameraTransition = {
    startPos: camera.position.clone(),
    endPos: getRevealCamPos(),
    startTarget: controls.target.clone(),
    endTarget: REVEAL_TARGET.clone(),
    elapsed: 0,
    duration: 2.1,
  };
}

function resetExperience() {
  closeBlessingModal();
  state = 'idle';
  unwrapElapsed = 0;

  celebrationHud.classList.remove('visible');
  celebrationHud.setAttribute('aria-hidden', 'true');
  introOverlay.classList.remove('hidden');

  // Reset gift box parts
  giftGroup.position.set(0, 0, 0);
  giftGroup.rotation.set(0, 0, 0);
  giftGroup.scale.setScalar(1);

  boxLid.position.set(0, LID_REST_Y, 0);
  boxLid.rotation.set(0, 0, 0);
  boxLid.visible = true;

  bowGroup.position.set(0, BOW_REST_Y, 0);
  bowGroup.rotation.set(0, 0, 0);
  bowGroup.scale.setScalar(1);
  bowGroup.visible = true;

  sideRibbons.forEach((r) => {
    r.pivot.position.copy(r.basePos);
    r.pivot.rotation.set(0, 0, 0);
  });

  coreOrb.scale.setScalar(0.55);
  coreGlowSprite.material.opacity = 0;
  beamUniforms.uIntensity.value = 0;
  skyUniforms.uGlowBoost.value = 0;
  boxCoreLight.intensity = 0.8;

  // Hide celebration elements
  doves.forEach((d) => {
    d.root.visible = false;
    d.root.scale.setScalar(0.15);
  });
  confettiMesh.visible = false;
  confettiData.forEach((c) => { c.active = false; });

  titleGroup.visible = false;
  titleGroup.scale.setScalar(0.001);
  orbitalRingsGroup.visible = false;
  orbitalRingsGroup.scale.setScalar(0.001);

  cardsGroup.visible = false;
  cardObjects.forEach((co) => co.group.scale.setScalar(0.001));

  cameraTransition = {
    startPos: camera.position.clone(),
    endPos: getIdleCamPos(),
    startTarget: controls.target.clone(),
    endTarget: IDLE_TARGET.clone(),
    elapsed: 0,
    duration: 1.45,
  };
}

// ============================================================
// Event Listeners (Click / Hover / Touch / Keyboard)
// ============================================================
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let pointerDownPos = { x: 0, y: 0 };

function updatePointer(e) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
}

renderer.domElement.addEventListener('pointermove', (e) => {
  updatePointer(e);
  raycaster.setFromCamera(pointer, camera);

  if (state === 'idle') {
    const hits = raycaster.intersectObject(boxCollider, false);
    hoveredGift = hits.length > 0;
    document.body.style.cursor = hoveredGift ? 'pointer' : 'grab';
  } else if (state === 'revealed') {
    const fronts = cardObjects.map((co) => co.front);
    const hits = raycaster.intersectObjects(fronts, false);
    hoveredCardIdx = hits.length > 0 ? hits[0].object.userData.cardIndex : -1;
    document.body.style.cursor = hoveredCardIdx >= 0 ? 'pointer' : 'grab';
  } else {
    hoveredGift = false;
    hoveredCardIdx = -1;
    document.body.style.cursor = 'default';
  }
});

renderer.domElement.addEventListener('pointerdown', (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('pointerup', (e) => {
  const dx = e.clientX - pointerDownPos.x;
  const dy = e.clientY - pointerDownPos.y;
  // Treat as click/tap only if user didn't drag the camera
  if (Math.hypot(dx, dy) > 8) return;

  updatePointer(e);
  raycaster.setFromCamera(pointer, camera);

  if (state === 'idle') {
    const hits = raycaster.intersectObject(boxCollider, false);
    if (hits.length > 0) {
      triggerUnwrap();
    }
  } else if (state === 'revealed') {
    const fronts = cardObjects.map((co) => co.front);
    const hits = raycaster.intersectObjects(fronts, false);
    if (hits.length > 0) {
      openBlessingModal(hits[0].object.userData.cardIndex);
    }
  }
});

controls.addEventListener('start', () => {
  isDraggingCamera = true;
  cameraTransition = null; // respect user orbit immediately
});
controls.addEventListener('end', () => {
  isDraggingCamera = false;
});

unwrapBtn.addEventListener('click', triggerUnwrap);

audioToggle.addEventListener('click', () => {
  const on = audio.toggle();
  audioToggle.setAttribute('aria-pressed', String(on));
});

cardsBtn.addEventListener('click', () => openBlessingModal(0));

sparkleBtn.addEventListener('click', () => {
  spawnConfettiBurst(1.05, 1.08, 0, 260);
  audio.playBurstChime();
  // Quick flash boost on the light pillar
  skyUniforms.uGlowBoost.value = Math.min(skyUniforms.uGlowBoost.value + 0.65, 1.45);
});

replayBtn.addEventListener('click', resetExperience);

modalClose.addEventListener('click', closeBlessingModal);
modalPrev.addEventListener('click', () => openBlessingModal(activeCardIndex - 1));
modalNext.addEventListener('click', () => openBlessingModal(activeCardIndex + 1));
modal.addEventListener('click', (e) => {
  if (e.target === modal) closeBlessingModal();
});

window.addEventListener('keydown', (e) => {
  if (modal.classList.contains('open')) {
    if (e.key === 'Escape') closeBlessingModal();
    if (e.key === 'ArrowLeft') openBlessingModal(activeCardIndex - 1);
    if (e.key === 'ArrowRight') openBlessingModal(activeCardIndex + 1);
    return;
  }
  if (state === 'idle' && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault();
    triggerUnwrap();
  }
});

window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.fov = w < 760 ? 52 : 44;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  if (composer) composer.setSize(w, h);
  starUniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 2);
});

// ============================================================
// Initialize Font-Dependent 3D Textures & Hide Loader
// ============================================================
async function initTextures() {
  if (document.fonts && document.fonts.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => window.setTimeout(resolve, 1600)),
    ]);
  }
  buildTitleTextures();
  buildBlessingCards();
}

await initTextures();
window.setTimeout(() => {
  loaderEl?.classList.add('done');
}, 260);

// ============================================================
// Main Animation Loop
// ============================================================
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  // Sky, stars, beam uniforms
  skyUniforms.uTime.value = t;
  starUniforms.uTime.value = t;
  beamUniforms.uTime.value = t;

  // Smooth camera transition
  if (cameraTransition) {
    cameraTransition.elapsed += dt;
    const p = easeOutCubic(clamp01(cameraTransition.elapsed / cameraTransition.duration));
    camera.position.lerpVectors(cameraTransition.startPos, cameraTransition.endPos, p);
    controls.target.lerpVectors(cameraTransition.startTarget, cameraTransition.endTarget, p);
    if (p >= 1) cameraTransition = null;
  }

  // Gently drift clouds around the horizon
  for (const c of clouds) {
    const a = c.baseAngle + t * c.speed * 0.25;
    c.sprite.position.set(
      Math.cos(a) * c.dist,
      c.baseY + Math.sin(t * 0.45 + c.phase) * 0.32,
      Math.sin(a) * c.dist
    );
  }

  // Rise golden ambient dust motes
  const mArr = moteGeo.attributes.position.array;
  for (let i = 0; i < moteCount; i++) {
    mArr[i * 3 + 1] += moteSpeed[i] * dt;
    mArr[i * 3] += Math.sin(t * 0.55 + motePhase[i]) * dt * 0.14;
    if (mArr[i * 3 + 1] > 10.2) {
      mArr[i * 3 + 1] = -2.2;
    }
  }
  moteGeo.attributes.position.needsUpdate = true;

  // Softly pulse pedestal halo & orbiting golden/lilac fairy lights
  baseHalo.scale.setScalar(1 + Math.sin(t * 1.4) * 0.045);
  baseHaloMat.opacity = state === 'idle' ? 0.42 + Math.sin(t * 1.9) * 0.12 : 0.62;
  fairyLightGroup.rotation.y = t * 0.22;
  for (const fl of fairyLights) {
    const pulse = 0.72 + 0.28 * Math.sin(t * 3.1 + fl.phase);
    fl.sprite.scale.setScalar(0.3 + pulse * 0.18);
    fl.sprite.material.opacity = 0.52 + pulse * 0.45;
  }

  // Gently shimmer the Star of Bethlehem high above the scene
  const starPulse = 1 + Math.sin(t * 1.8) * 0.1;
  bethlehemStar.scale.set(
    (state === 'idle' ? 2.15 : 3.2) * starPulse,
    (state === 'idle' ? 2.15 : 3.2) * starPulse,
    1
  );
  bethlehemStar.position.y = state === 'idle' ? 3.55 + Math.sin(t * 0.9) * 0.06 : 6.15 + Math.sin(t * 0.9) * 0.08;
  bethlehemStar.material.opacity = state === 'idle' ? 0.8 + Math.sin(t * 2.2) * 0.15 : 0.94 + Math.sin(t * 2.2) * 0.06;

  // ---------- IDLE STATE ----------
  if (state === 'idle') {
    const bob = Math.sin(t * 1.55) * 0.18;
    giftGroup.position.y = bob;
    giftGroup.rotation.y += dt * (hoveredGift ? 0.72 : 0.28);
    const targetScale = hoveredGift ? 1.055 : 1.0;
    giftGroup.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), dt * 6);

    // Subtle shimmer peeking from under lid inviting the click
    const peek = 0.04 + Math.sin(t * 2.5) * 0.025 + (hoveredGift ? 0.05 : 0);
    boxLid.position.y = LID_REST_Y + peek;
    coreGlowSprite.material.opacity = 0.2 + Math.sin(t * 2.6) * 0.1 + (hoveredGift ? 0.28 : 0);
    boxCoreLight.intensity = 1.1 + (hoveredGift ? 1.1 : 0.25 * Math.sin(t * 2.6));
    beamUniforms.uIntensity.value = THREE.MathUtils.lerp(
      beamUniforms.uIntensity.value,
      hoveredGift ? 0.18 : 0.07,
      dt * 4
    );
  }

  // ---------- UNWRAPPING / REVEALED ----------
  if (state === 'unwrapping' || state === 'revealed') {
    unwrapElapsed += dt;

    // Gentle decay of extra sparkle boost
    if (skyUniforms.uGlowBoost.value > 0.72) {
      skyUniforms.uGlowBoost.value = THREE.MathUtils.lerp(skyUniforms.uGlowBoost.value, 0.72, dt * 1.4);
    } else {
      skyUniforms.uGlowBoost.value = THREE.MathUtils.lerp(skyUniforms.uGlowBoost.value, 0.72, dt * 0.8);
    }

    // Phase 1 (0 -> 0.55s): Bow lifts off and dissolves into light; side ribbons peel open
    const bowP = clamp01(unwrapElapsed / 0.75);
    bowGroup.position.y = BOW_REST_Y + easeOutCubic(bowP) * 3.1;
    bowGroup.rotation.y = bowP * Math.PI * 1.6;
    bowGroup.scale.setScalar(Math.max(0.001, 1 - bowP * 0.92));
    if (bowP >= 1) bowGroup.visible = false;

    const ribP = clamp01((unwrapElapsed - 0.1) / 0.72);
    const ribE = easeOutCubic(ribP);
    sideRibbons.forEach((r) => {
      if (r.rotAxis === 'x') r.pivot.rotation.x = r.rotSign * ribE * 1.52;
      if (r.rotAxis === 'z') r.pivot.rotation.z = r.rotSign * ribE * 1.52;
    });

    // Anticipation squash right before lid pops
    const squashP = clamp01(unwrapElapsed / 0.42);
    if (unwrapElapsed < 0.5) {
      const s = 1 - Math.sin(squashP * Math.PI) * 0.08;
      giftGroup.scale.set(1 + (1 - s) * 0.6, s, 1 + (1 - s) * 0.6);
    } else {
      giftGroup.scale.lerp(new THREE.Vector3(0.86, 0.86, 0.86), dt * 2.2);
    }

    // Smoothly sink base slightly lower so the revealed name + doves dominate the frame
    const baseSink = easeOutCubic(clamp01((unwrapElapsed - 0.6) / 1.5));
    giftGroup.position.y = THREE.MathUtils.lerp(0, -1.05, baseSink) + Math.sin(t * 1.15) * 0.06;
    giftGroup.rotation.y += dt * 0.16;

    // Phase 2 (0.48 -> 1.55s): Lid pops upward, arcs away & disappears
    if (unwrapElapsed >= 0.48) {
      const lidP = clamp01((unwrapElapsed - 0.48) / 1.15);
      const lidE = easeOutCubic(lidP);
      boxLid.position.y = LID_REST_Y + Math.sin(lidP * Math.PI * 0.85) * 3.8 + lidE * 1.2;
      boxLid.position.x = lidE * 4.4;
      boxLid.position.z = -lidE * 3.2;
      boxLid.rotation.z = -lidE * 1.9;
      boxLid.rotation.x = lidE * 0.85;
      if (lidP >= 0.99) boxLid.visible = false;

      // Trigger massive confetti burst right as lid pops!
      if (!confettiMesh.visible) {
        spawnConfettiBurst(0.85, 1.15, 0, CONFETTI_COUNT);
      }
    }

    // Pillar of Light rises gracefully (warm subtle glow, never washing out Amber's name!)
    const beamP = easeOutCubic(clamp01((unwrapElapsed - 0.45) / 1.0));
    beamUniforms.uIntensity.value = beamP * (0.72 + Math.sin(t * 2.2) * 0.06);
    coreOrb.scale.setScalar(0.45 + beamP * 0.8 + Math.sin(t * 3.5) * 0.06);
    coreGlowSprite.material.opacity = beamP * 0.48;
    boxCoreLight.intensity = 0.8 + beamP * 2.2;

    // Phase 3: 7 Graceful White Doves soar up out of the light beam
    doves.forEach((d) => {
      const localT = unwrapElapsed - d.delay;
      if (localT <= 0) return;

      d.root.visible = true;
      const climbP = clamp01(localT / 2.2);
      const climbE = easeOutCubic(climbP);

      const scaleVal = THREE.MathUtils.lerp(0.18, 0.72, climbE);
      d.root.scale.setScalar(scaleVal);

      const orbitAngle = d.baseAngle + localT * d.orbitSpeed * 0.82;
      const r = THREE.MathUtils.lerp(0.25, d.orbitRadius, climbE);
      const y = THREE.MathUtils.lerp(
        -0.1,
        d.targetHeight,
        climbE
      ) + Math.sin(t * 1.5 + d.phase) * 0.36;

      const x = Math.cos(orbitAngle) * r;
      const z = Math.sin(orbitAngle) * r;

      // Compute tangent direction so dove faces smoothly where it flies
      const nextAngle = orbitAngle + 0.08;
      const nx = Math.cos(nextAngle) * r;
      const nz = Math.sin(nextAngle) * r;
      d.root.position.set(x, y, z);
      d.root.lookAt(nx, y + Math.cos(t * 1.5 + d.phase) * 0.15, nz);

      // Gentle banking into the turn + lively wing flap
      d.root.rotateZ(-0.22);
      const flapSpeed = localT < 1.8 ? d.flapSpeed * 1.35 : d.flapSpeed;
      const flap = Math.sin(t * flapSpeed + d.phase) * (localT < 1.8 ? 0.62 : 0.48);
      d.leftWingPivot.rotation.z = -flap + 0.1;
      d.rightWingPivot.rotation.z = flap - 0.1;
    });

    // Phase 4: Reveal luminous 3D "Merry Christmas Amber Shongwe" + Golden Halo Rings
    if (unwrapElapsed >= 0.85) {
      titleGroup.visible = true;
      orbitalRingsGroup.visible = true;
      const titleP = easeOutBack(clamp01((unwrapElapsed - 0.85) / 0.95));
      titleGroup.scale.setScalar(Math.max(0.001, titleP));
      titleGroup.position.y = 3.65 + Math.sin(t * 1.25) * 0.12;
      // Billboard softly toward camera so text is always readable from any orbit angle!
      titleGroup.quaternion.slerp(camera.quaternion, 0.16);

      const ringP = easeOutCubic(clamp01((unwrapElapsed - 0.8) / 1.2));
      orbitalRingsGroup.scale.setScalar(Math.max(0.001, ringP));
      ring1.rotation.z += dt * 0.22;
      ring2.rotation.z -= dt * 0.15;
    }

    // Phase 5: Reveal 6 Orbiting Blessing Cards
    if (unwrapElapsed >= 1.25) {
      cardsGroup.visible = true;
      cardOrbitAngle += dt * (hoveredCardIdx >= 0 ? 0.035 : 0.13);

      const cardRevealP = easeOutBack(clamp01((unwrapElapsed - 1.25) / 0.9));
      cardObjects.forEach((co, i) => {
        const a = co.baseAngle + cardOrbitAngle;
        const r = CARD_ORBIT_R * Math.min(1, easeOutCubic(clamp01((unwrapElapsed - 1.25) / 1.05)));
        const y = co.yOffset + Math.sin(t * 1.15 + i * 1.1) * 0.14;
        co.group.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
        co.group.lookAt(camera.position.x, y + (camera.position.y - y) * 0.22, camera.position.z);

        const targetHover = hoveredCardIdx === i ? 1.16 : 1.0;
        co.hoverScale = THREE.MathUtils.lerp(co.hoverScale, targetHover, dt * 8);
        co.group.scale.setScalar(Math.max(0.001, cardRevealP * co.hoverScale));
        co.glow.material.opacity = THREE.MathUtils.lerp(
          co.glow.material.opacity,
          hoveredCardIdx === i ? 0.55 : 0.14,
          dt * 8
        );
      });
    }

    // Transition to 'revealed' state cleanly
    if (state === 'unwrapping' && unwrapElapsed >= 1.85) {
      state = 'revealed';
      celebrationHud.classList.add('visible');
      celebrationHud.setAttribute('aria-hidden', 'false');
    }
  }

  // ---------- Update Confetti Physics ----------
  if (confettiMesh.visible) {
    let anyActive = false;
    for (let i = 0; i < CONFETTI_COUNT; i++) {
      const c = confettiData[i];
      if (!c.active) {
        dummy.position.set(0, -100, 0);
        dummy.scale.setScalar(0);
        dummy.updateMatrix();
        confettiMesh.setMatrixAt(i, dummy.matrix);
        continue;
      }
      anyActive = true;
      c.life += dt;
      // Gentle gravity + air drag + fluttering sway
      c.vel.y -= 3.8 * dt;
      c.vel.multiplyScalar(1 - 0.65 * dt);
      c.pos.addScaledVector(c.vel, dt);
      c.pos.x += Math.sin(t * 2.5 + i) * dt * 0.35;
      c.pos.z += Math.cos(t * 2.1 + i * 0.7) * dt * 0.35;

      c.rot.x += c.rotVel.x * dt;
      c.rot.y += c.rotVel.y * dt;
      c.rot.z += c.rotVel.z * dt;

      const fade = 1 - clamp01((c.life - c.maxLife * 0.65) / (c.maxLife * 0.35));
      dummy.position.copy(c.pos);
      dummy.rotation.copy(c.rot);
      dummy.scale.setScalar(c.scale * fade);
      dummy.updateMatrix();
      confettiMesh.setMatrixAt(i, dummy.matrix);

      if (c.life >= c.maxLife || c.pos.y < -5.5) {
        c.active = false;
      }
    }
    confettiMesh.instanceMatrix.needsUpdate = true;
    if (!anyActive && state === 'idle') confettiMesh.visible = false;
  }

  // Gentle idle camera drift when not dragging
  if (!isDraggingCamera && !cameraTransition && state === 'revealed' && !modal.classList.contains('open')) {
    // Very subtle breathing sway around target
    const sway = Math.sin(t * 0.25) * 0.0005;
    camera.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), sway);
  }

  controls.update();

  if (composer) {
    composer.render();
  } else {
    renderer.render(scene, camera);
  }
}

animate();
