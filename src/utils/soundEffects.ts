// Cinematic Dune-inspired Web Audio synthesis engine for Nauczalnik:
// - Crisp smartphone message-typing keypress clicks for UI & option taps (no hollow beeps)
// - Monumental Arrakis brass swells, deep sub-bass pulses, oud/kanun plucks,
//   haunting desert fifths, and spice-wind shimmer for stage celebrations & feedback.

let sharedAudioCtx: AudioContext | null = null;
let sfxBus: GainNode | null = null;
let keyTapBus: GainNode | null = null;
let cachedWindNoise: AudioBuffer | null = null;
let cachedCrunchNoise: AudioBuffer | null = null;
let noiseCtxRef: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  try {
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
      sfxBus = sharedAudioCtx.createGain();
      sfxBus.gain.value = 0.9;

      keyTapBus = sharedAudioCtx.createGain();
      keyTapBus.gain.value = 0.95;

      // Gentle master compressor glues horns, sub-bass, and taps without clipping
      let masterDest: AudioNode = sharedAudioCtx.destination;
      if (typeof sharedAudioCtx.createDynamicsCompressor === 'function') {
        const compressor = sharedAudioCtx.createDynamicsCompressor();
        compressor.threshold.value = -15;
        compressor.knee.value = 14;
        compressor.ratio.value = 3.4;
        compressor.attack.value = 0.008;
        compressor.release.value = 0.22;
        compressor.connect(sharedAudioCtx.destination);
        masterDest = compressor;
      }

      // Warm cinema low-pass shelf keeps desert horns lush and non-fatiguing
      if (typeof sharedAudioCtx.createBiquadFilter === 'function') {
        const warmthShelf = sharedAudioCtx.createBiquadFilter();
        warmthShelf.type = 'lowpass';
        warmthShelf.frequency.value = 2300;
        warmthShelf.Q.value = 0.6;
        sfxBus.connect(warmthShelf);
        warmthShelf.connect(masterDest);
      } else {
        sfxBus.connect(masterDest);
      }

      // Key taps bypass heavy lowpass so they stay crisp & authentic like typing a message
      keyTapBus.connect(masterDest);
    }

    if (sharedAudioCtx.state === 'suspended') {
      void sharedAudioCtx.resume();
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

function getSfxDestination(ctx: AudioContext): AudioNode {
  return sfxBus ?? ctx.destination;
}

function getKeyTapDestination(ctx: AudioContext): AudioNode {
  return keyTapBus ?? ctx.destination;
}

function getWindNoiseBuffer(ctx: AudioContext): AudioBuffer | null {
  if (typeof ctx.createBuffer !== 'function' || !ctx.sampleRate) return null;
  if (noiseCtxRef !== ctx) {
    cachedWindNoise = null;
    cachedCrunchNoise = null;
    noiseCtxRef = ctx;
  }

  if (!cachedWindNoise) {
    const length = Math.max(1024, Math.floor(ctx.sampleRate * 2.4));
    const buf = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buf.getChannelData(0);
    // Soft pink-ish desert sand noise
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.045 * white) / 1.045;
      data[i] = last * 3.1;
    }
    cachedWindNoise = buf;
  }
  return cachedWindNoise;
}

function getCrunchNoiseBuffer(ctx: AudioContext): AudioBuffer | null {
  if (typeof ctx.createBuffer !== 'function' || !ctx.sampleRate) return null;
  if (noiseCtxRef !== ctx) {
    cachedWindNoise = null;
    cachedCrunchNoise = null;
    noiseCtxRef = ctx;
  }

  if (!cachedCrunchNoise) {
    const length = Math.max(256, Math.floor(ctx.sampleRate * 0.045));
    const buf = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buf.getChannelData(0);
    // Granular fine-sand / soft-dough crunch spikes
    for (let i = 0; i < length; i++) {
      const env = Math.exp(-i / (length * 0.42));
      const grain = Math.pow(Math.random(), 1.8) * (Math.random() < 0.5 ? -1 : 1) * 1.9;
      data[i] = grain * env;
    }
    cachedCrunchNoise = buf;
  }
  return cachedCrunchNoise;
}

// Ultra-clean iOS / Gboard message-typing keypress ("tock"):
// Dry, solid, zero-crunch, zero-squish micro-impulse (6-9ms total)
function playKeyboardTap(
  ctx: AudioContext,
  variant: 'standard' | 'delete' | 'tile' = 'standard',
  stepIndex: number = 0
): void {
  const now = ctx.currentTime;
  const dest = getKeyTapDestination(ctx);
  const jitter = 0.97 + Math.random() * 0.06;

  const isDelete = variant === 'delete';
  const stepLift = variant === 'tile' ? (stepIndex % 4) * 55 : 0;

  // Primary clean solid phone-key body (instantaneous dry sine drop, zero putty wobble or hiss)
  const body = ctx.createOscillator();
  const bodyGain = ctx.createGain();
  body.type = 'sine';
  const startFreq = (isDelete ? 1160 : 1680 + stepLift) * jitter;
  const endFreq = (isDelete ? 490 : 720) * jitter;
  body.frequency.setValueAtTime(startFreq, now);
  body.frequency.exponentialRampToValueAtTime(endFreq, now + (isDelete ? 0.008 : 0.0065));

  bodyGain.gain.setValueAtTime(0.0001, now);
  bodyGain.gain.linearRampToValueAtTime(isDelete ? 0.085 : 0.1, now + 0.0009);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + (isDelete ? 0.011 : 0.0085));

  body.connect(bodyGain);
  bodyGain.connect(dest);
  body.start(now);
  body.stop(now + 0.014);

  // Subtle crisp glass/keycap leading tick (pure triangle, 3ms only — zero noise crunch)
  const edge = ctx.createOscillator();
  const edgeGain = ctx.createGain();
  edge.type = 'triangle';
  edge.frequency.setValueAtTime((isDelete ? 1950 : 2850) * jitter, now);
  edge.frequency.exponentialRampToValueAtTime(isDelete ? 900 : 1250, now + 0.003);

  edgeGain.gain.setValueAtTime(0.0001, now);
  edgeGain.gain.linearRampToValueAtTime(isDelete ? 0.028 : 0.036, now + 0.0005);
  edgeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.0038);

  edge.connect(edgeGain);
  edgeGain.connect(dest);
  edge.start(now);
  edge.stop(now + 0.006);
}

// Plucked desert oud / kanun harmonic string
function playOudPluck(
  ctx: AudioContext,
  destination: AudioNode,
  freq: number,
  startTime: number,
  duration: number,
  volume: number
): void {
  const fund = ctx.createOscillator();
  const harmonic = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  const harmGain = ctx.createGain();

  fund.type = 'triangle';
  fund.frequency.setValueAtTime(freq, startTime);

  // Subtle nasal desert harmonic (just below 2nd partial or octave)
  harmonic.type = 'sawtooth';
  harmonic.frequency.setValueAtTime(freq * 1.002, startTime);

  filter.type = 'lowpass';
  filter.Q.value = 1.4;
  filter.frequency.setValueAtTime(Math.min(freq * 5.2, 2900), startTime);
  filter.frequency.exponentialRampToValueAtTime(Math.max(360, freq * 1.35), startTime + Math.min(duration * 0.65, 0.35));

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(volume, startTime + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  harmGain.gain.setValueAtTime(0.0001, startTime);
  harmGain.gain.linearRampToValueAtTime(volume * 0.28, startTime + 0.005);
  harmGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.55);

  fund.connect(filter);
  harmonic.connect(harmGain);
  harmGain.connect(filter);
  filter.connect(gain);
  gain.connect(destination);

  fund.start(startTime);
  harmonic.start(startTime);
  fund.stop(startTime + duration + 0.03);
  harmonic.stop(startTime + duration * 0.6 + 0.03);
}

// Mystical shimmering spice harmonic bell (pure, atmospheric, zero shrillness)
function playSpiceShimmer(
  ctx: AudioContext,
  destination: AudioNode,
  freq: number,
  startTime: number,
  duration: number,
  volume: number
): void {
  const osc = ctx.createOscillator();
  const fifth = ctx.createOscillator();
  const gain = ctx.createGain();
  const fifthGain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, startTime);
  fifth.type = 'sine';
  fifth.frequency.setValueAtTime(Math.min(freq * 1.5, 2200), startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(volume, startTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  fifthGain.gain.setValueAtTime(0.0001, startTime);
  fifthGain.gain.linearRampToValueAtTime(volume * 0.16, startTime + 0.028);
  fifthGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.6);

  osc.connect(gain);
  fifth.connect(fifthGain);
  gain.connect(destination);
  fifthGain.connect(destination);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.04);
  fifth.start(startTime);
  fifth.stop(startTime + duration * 0.65 + 0.04);
}

// Monumental Dune brass / desert shofar horn swell
function playDuneHorn(
  ctx: AudioContext,
  destination: AudioNode,
  freq: number,
  startTime: number,
  duration: number,
  volume: number,
  attack: number = 0.14
): void {
  const oscA = ctx.createOscillator();
  const oscB = ctx.createOscillator();
  const oscSub = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  const subGain = ctx.createGain();

  // Slightly detuned stacked saws create wide cinematic desert brass chorus
  oscA.type = 'sawtooth';
  oscA.frequency.setValueAtTime(freq * 0.9945, startTime);
  oscB.type = 'sawtooth';
  oscB.frequency.setValueAtTime(freq * 1.0055, startTime);

  // Rich sub-octave foundation
  oscSub.type = 'triangle';
  oscSub.frequency.setValueAtTime(freq * 0.5, startTime);
  subGain.gain.value = 0.55;

  // Dramatic brass bloom filter sweep (dark -> majestic -> distant desert haze)
  filter.type = 'lowpass';
  filter.Q.value = 1.15;
  filter.frequency.setValueAtTime(Math.max(180, freq * 0.95), startTime);
  filter.frequency.exponentialRampToValueAtTime(
    Math.min(freq * 4.4, 2000),
    startTime + Math.min(attack * 1.7, duration * 0.48)
  );
  filter.frequency.exponentialRampToValueAtTime(
    Math.max(220, freq * 1.15),
    startTime + duration
  );

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(volume, startTime + attack);
  gain.gain.setValueAtTime(volume * 0.86, startTime + Math.max(attack + 0.02, duration * 0.58));
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  oscA.connect(filter);
  oscB.connect(filter);
  oscSub.connect(subGain);
  subGain.connect(filter);
  filter.connect(gain);
  gain.connect(destination);

  oscA.start(startTime);
  oscB.start(startTime);
  oscSub.start(startTime);
  oscA.stop(startTime + duration + 0.04);
  oscB.stop(startTime + duration + 0.04);
  oscSub.stop(startTime + duration + 0.04);
}

// Expressive desert duduk / distant vocal swell (haunting Dune melodic lead)
function playDesertLead(
  ctx: AudioContext,
  destination: AudioNode,
  freq: number,
  startTime: number,
  duration: number,
  volume: number,
  slideFromFreq?: number
): void {
  const osc = ctx.createOscillator();
  const body = ctx.createOscillator();
  const formant = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  const bodyGain = ctx.createGain();

  osc.type = 'sawtooth';
  body.type = 'sine';

  if (slideFromFreq) {
    osc.frequency.setValueAtTime(slideFromFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(freq, startTime + Math.min(0.11, duration * 0.3));
    body.frequency.setValueAtTime(slideFromFreq, startTime);
    body.frequency.exponentialRampToValueAtTime(freq, startTime + Math.min(0.11, duration * 0.3));
  } else {
    osc.frequency.setValueAtTime(freq, startTime);
    body.frequency.setValueAtTime(freq, startTime);
  }

  formant.type = 'bandpass';
  formant.frequency.setValueAtTime(Math.min(Math.max(freq * 1.65, 580), 1650), startTime);
  formant.Q.value = 1.9;

  bodyGain.gain.value = 0.5;

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(volume, startTime + Math.min(0.08, duration * 0.25));
  gain.gain.setValueAtTime(volume * 0.85, startTime + duration * 0.6);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(formant);
  formant.connect(gain);
  body.connect(bodyGain);
  bodyGain.connect(gain);
  gain.connect(destination);

  osc.start(startTime);
  body.start(startTime);
  osc.stop(startTime + duration + 0.04);
  body.stop(startTime + duration + 0.04);
}

// Deep chesty Arrakis war drum / sub-bass pulse
function playArrakisDrum(
  ctx: AudioContext,
  destination: AudioNode,
  freq: number,
  startTime: number,
  duration: number,
  volume: number
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq * 1.9, startTime);
  osc.frequency.exponentialRampToValueAtTime(freq, startTime + 0.085);
  osc.frequency.exponentialRampToValueAtTime(Math.max(36, freq * 0.72), startTime + duration);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(volume, startTime + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  gain.connect(destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.04);
}

// Swept filtered desert spice wind atmosphere
function playDesertWind(
  ctx: AudioContext,
  destination: AudioNode,
  startTime: number,
  duration: number,
  volume: number
): void {
  const windBuf = getWindNoiseBuffer(ctx);
  if (!windBuf || typeof ctx.createBufferSource !== 'function') return;

  const src = ctx.createBufferSource();
  src.buffer = windBuf;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 1.6;
  filter.frequency.setValueAtTime(310, startTime);
  filter.frequency.exponentialRampToValueAtTime(1180, startTime + duration * 0.42);
  filter.frequency.exponentialRampToValueAtTime(420, startTime + duration);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(volume, startTime + duration * 0.28);
  gain.gain.setValueAtTime(volume * 0.75, startTime + duration * 0.55);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(destination);
  src.start(startTime);
  if (typeof src.stop === 'function') {
    src.stop(startTime + duration + 0.05);
  }
}

// --- Public API ---

// Crisp message-typing keypress click for option selection & buttons
export function playClickSound(enabled: boolean = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    playKeyboardTap(ctx, 'standard');
  } catch {
    // Ignore audio errors
  }
}

// Crisp keyboard tap when selecting a word-bank tile (no melodic marimba)
export function playTilePopSound(enabled: boolean = true, stepIndex: number = 0): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    playKeyboardTap(ctx, 'tile', stepIndex);
  } catch {
    // Ignore audio errors
  }
}

// Soft slightly lower backspace-style tap when removing a word tile
export function playTileRemoveSound(enabled: boolean = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    playKeyboardTap(ctx, 'delete');
  } catch {
    // Ignore audio errors
  }
}

// Tactile dense-mass press & crisp desert-sand micro-crunch specifically for pressing SPRAWDŹ
export function playCheckPressSound(enabled: boolean = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const dest = getKeyTapDestination(ctx);

    // 1. Cushioned dense press body ("wciskanie masy")
    const press = ctx.createOscillator();
    const pressFilter = ctx.createBiquadFilter();
    const pressGain = ctx.createGain();
    press.type = 'sine';
    press.frequency.setValueAtTime(215, now);
    press.frequency.exponentialRampToValueAtTime(76, now + 0.056);

    pressFilter.type = 'lowpass';
    pressFilter.frequency.setValueAtTime(490, now);

    pressGain.gain.setValueAtTime(0.0001, now);
    pressGain.gain.linearRampToValueAtTime(0.18, now + 0.005);
    pressGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.064);

    press.connect(pressFilter);
    pressFilter.connect(pressGain);
    pressGain.connect(dest);
    press.start(now);
    press.stop(now + 0.072);

    // 2. Three staggered sand/clay micro-crunch bursts ("chrupanie")
    const crunchBuf = getCrunchNoiseBuffer(ctx);
    if (crunchBuf && typeof ctx.createBufferSource === 'function') {
      const grains: Array<{ offset: number; freq: number; gain: number; dur: number }> = [
        { offset: 0.0, freq: 1420, gain: 0.11, dur: 0.026 },
        { offset: 0.015, freq: 1960, gain: 0.095, dur: 0.024 },
        { offset: 0.031, freq: 2480, gain: 0.075, dur: 0.022 },
      ];

      grains.forEach((g) => {
        const src = ctx.createBufferSource();
        src.buffer = crunchBuf;

        const band = ctx.createBiquadFilter();
        band.type = 'bandpass';
        band.frequency.setValueAtTime(g.freq, now + g.offset);
        band.Q.value = 1.9;

        const gNode = ctx.createGain();
        gNode.gain.setValueAtTime(0.0001, now + g.offset);
        gNode.gain.linearRampToValueAtTime(g.gain, now + g.offset + 0.0025);
        gNode.gain.exponentialRampToValueAtTime(0.0005, now + g.offset + g.dur);

        src.connect(band);
        band.connect(gNode);
        gNode.connect(dest);
        src.start(now + g.offset);
        if (typeof src.stop === 'function') {
          src.stop(now + g.offset + g.dur + 0.01);
        }
      });
    }
  } catch {
    // Ignore audio errors
  }
}

// Warm luminous desert oud + fifth chime on correct answers (D-major / Phrygian lift across combo)
const DESERT_CORRECT_CHIMES: Array<[number, number]> = [
  [587.33, 880.0],    // D5 -> A5 (open desert fifth)
  [659.25, 987.77],   // E5 -> B5
  [739.99, 1108.73],  // F#5 -> C#6
  [783.99, 1174.66],  // G5 -> D6
  [880.0, 1318.51],   // A5 -> E6
];

export function playCorrectSound(enabled: boolean = true, combo: number = 1): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const dest = getSfxDestination(ctx);

    const idx = Math.min(Math.max(0, combo - 1), DESERT_CORRECT_CHIMES.length - 1);
    const [rootFreq, fifthFreq] = DESERT_CORRECT_CHIMES[idx];

    // Warm resonant root pluck + subtle lower octave body
    playOudPluck(ctx, dest, rootFreq, now, 0.22, 0.16);
    playSpiceShimmer(ctx, dest, rootFreq * 0.5, now, 0.24, 0.1);

    // Rising open desert fifth bloom
    const secondTime = now + 0.085;
    playOudPluck(ctx, dest, fifthFreq, secondTime, 0.42, 0.18);
    playSpiceShimmer(ctx, dest, fifthFreq, secondTime, 0.48, 0.12);
    playSpiceShimmer(ctx, dest, rootFreq, secondTime + 0.012, 0.36, 0.08);
  } catch {
    // Ignore audio errors
  }
}

// Low muted desert horn sigh on wrong answers (Eb3 -> D3 -> A2 Phrygian descent)
export function playWrongSound(enabled: boolean = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const dest = getSfxDestination(ctx);

    const mainOsc = ctx.createOscillator();
    const subOsc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    mainOsc.type = 'sawtooth';
    subOsc.type = 'triangle';

    // Subtle solemn desert Phrygian drop (Eb3 -> D3 -> A2)
    mainOsc.frequency.setValueAtTime(155.56, now);
    mainOsc.frequency.exponentialRampToValueAtTime(146.83, now + 0.16);
    mainOsc.frequency.exponentialRampToValueAtTime(110.0, now + 0.46);

    subOsc.frequency.setValueAtTime(77.78, now);
    subOsc.frequency.exponentialRampToValueAtTime(73.42, now + 0.16);
    subOsc.frequency.exponentialRampToValueAtTime(55.0, now + 0.46);

    filter.type = 'lowpass';
    filter.Q.value = 1.4;
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.exponentialRampToValueAtTime(190, now + 0.48);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.045);
    gain.gain.setValueAtTime(0.13, now + 0.22);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.52);

    mainOsc.connect(filter);
    subOsc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    mainOsc.start(now);
    subOsc.start(now);
    mainOsc.stop(now + 0.54);
    subOsc.stop(now + 0.54);
  } catch {
    // Ignore audio errors
  }
}

// Relaxing squishy stress-ball ("gniotek") squeeze for starting & repeating lessons
export function playLessonStartSound(enabled: boolean = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const dest = getSfxDestination(ctx);

    // 1. Soft elastic squeeze-down & gentle rebound body (silicone/rubber puff)
    const body = ctx.createOscillator();
    const bodyFilter = ctx.createBiquadFilter();
    const bodyGain = ctx.createGain();
    body.type = 'sine';
    body.frequency.setValueAtTime(248, now);
    body.frequency.exponentialRampToValueAtTime(132, now + 0.11);
    body.frequency.exponentialRampToValueAtTime(188, now + 0.25);

    bodyFilter.type = 'lowpass';
    bodyFilter.Q.value = 1.25;
    bodyFilter.frequency.setValueAtTime(460, now);
    bodyFilter.frequency.exponentialRampToValueAtTime(240, now + 0.11);
    bodyFilter.frequency.exponentialRampToValueAtTime(340, now + 0.25);

    bodyGain.gain.setValueAtTime(0.0001, now);
    bodyGain.gain.linearRampToValueAtTime(0.16, now + 0.032);
    bodyGain.gain.setValueAtTime(0.12, now + 0.11);
    bodyGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.28);

    body.connect(bodyFilter);
    bodyFilter.connect(bodyGain);
    bodyGain.connect(dest);
    body.start(now);
    body.stop(now + 0.3);

    // 2. Whisper-soft second rebound puff (stress ball relaxing back into shape)
    const rebound = ctx.createOscillator();
    const reboundGain = ctx.createGain();
    rebound.type = 'sine';
    rebound.frequency.setValueAtTime(175, now + 0.14);
    rebound.frequency.exponentialRampToValueAtTime(222, now + 0.27);

    reboundGain.gain.setValueAtTime(0.0001, now + 0.14);
    reboundGain.gain.linearRampToValueAtTime(0.068, now + 0.185);
    reboundGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.3);

    rebound.connect(reboundGain);
    reboundGain.connect(dest);
    rebound.start(now + 0.14);
    rebound.stop(now + 0.32);

    // 3. Gentle fine sand/flour shifting inside the stress ball (ASMR squish texture)
    const windBuf = getWindNoiseBuffer(ctx);
    if (windBuf && typeof ctx.createBufferSource === 'function') {
      const src = ctx.createBufferSource();
      src.buffer = windBuf;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 2.1;
      filter.frequency.setValueAtTime(560, now);
      filter.frequency.exponentialRampToValueAtTime(1180, now + 0.12);
      filter.frequency.exponentialRampToValueAtTime(520, now + 0.28);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, now);
      nGain.gain.linearRampToValueAtTime(0.075, now + 0.05);
      nGain.gain.setValueAtTime(0.055, now + 0.13);
      nGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.3);

      src.connect(filter);
      filter.connect(nGain);
      nGain.connect(dest);
      src.start(now);
      if (typeof src.stop === 'function') {
        src.stop(now + 0.32);
      }
    }
  } catch {
    // Ignore audio errors
  }
}

// Crisp plucked desert oud open-fifth chord for matched pairs
export function playMatchPairSound(enabled: boolean = true, pairIndex: number = 0): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const dest = getSfxDestination(ctx);
    const roots = [293.66, 329.63, 369.99, 440.0, 493.88]; // D4, E4, F#4, A4, B4
    const root = roots[Math.max(0, pairIndex) % roots.length];
    playOudPluck(ctx, dest, root, now, 0.18, 0.13);
    playOudPluck(ctx, dest, root * 1.5, now + 0.055, 0.28, 0.13);
  } catch {
    // Ignore audio errors
  }
}

// Mystical shimmering spice-vault harmonic arpeggio for chests & daily refresh rewards
export function playChestRewardSound(enabled: boolean = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const dest = getSfxDestination(ctx);

    playArrakisDrum(ctx, dest, 73.42, now, 0.48, 0.2);
    playDesertWind(ctx, dest, now, 1.15, 0.06);

    // Exotic D Phrygian-dominant sparkle resolving into open fifth
    const notes = [293.66, 369.99, 440.0, 587.33, 659.25, 880.0];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.085;
      playOudPluck(ctx, dest, freq, t, 0.46, 0.13);
      playSpiceShimmer(ctx, dest, freq, t, 0.56, 0.09);
    });
  } catch {
    // Ignore audio errors
  }
}

// Soaring Arrakis horn fifth leap when skipping ahead to a new section
export function playJumpSuccessSound(enabled: boolean = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const dest = getSfxDestination(ctx);

    playArrakisDrum(ctx, dest, 73.42, now, 0.52, 0.24);
    playDuneHorn(ctx, dest, 220.0, now + 0.05, 0.58, 0.11, 0.12);
    playDuneHorn(ctx, dest, 293.66, now + 0.22, 0.85, 0.13, 0.14);

    const leap = [293.66, 440.0, 587.33, 739.99, 880.0];
    leap.forEach((freq, idx) => {
      const t = now + idx * 0.08;
      playOudPluck(ctx, dest, freq, t, 0.44, 0.14);
      if (idx >= 2) {
        playSpiceShimmer(ctx, dest, freq, t, 0.6, 0.09);
      }
    });
  } catch {
    // Ignore audio errors
  }
}

// Epic Dune / Arrakis Stage-Complete Soundscape:
// Deep drum & sub-bass pulse -> monumental Phrygian horn swell -> haunting desert duduk/vocal
// resolving into a radiant open D-fifth chord floating over warm spice wind!
export function playCelebrationSound(enabled: boolean = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const dest = getSfxDestination(ctx);

    // 1. Desert wind bed sweeping beneath the horizon
    playDesertWind(ctx, dest, now, 2.35, 0.085);

    // 2. Arrakis war-drum heartbeat (low sub D2 pulse -> powerful resolution impact)
    playArrakisDrum(ctx, dest, 73.42, now, 0.65, 0.28);
    playArrakisDrum(ctx, dest, 55.0, now + 0.36, 0.45, 0.18);
    playArrakisDrum(ctx, dest, 73.42, now + 0.62, 1.15, 0.32);

    // 3. Opening mysterious desert horn tension (D3 + A3 + quiet Phrygian Eb3 shadow)
    playDuneHorn(ctx, dest, 146.83, now + 0.02, 0.72, 0.11, 0.22); // D3
    playDuneHorn(ctx, dest, 220.0, now + 0.08, 0.66, 0.085, 0.22); // A3
    playDuneHorn(ctx, dest, 155.56, now + 0.12, 0.46, 0.055, 0.18); // Eb3 desert tension

    // 4. Monumental Arrakis resolution horn wall (open cinematic D power chord!)
    const swell = now + 0.62;
    playDuneHorn(ctx, dest, 146.83, swell, 1.62, 0.13, 0.24); // D3
    playDuneHorn(ctx, dest, 220.0, swell, 1.56, 0.11, 0.26);  // A3
    playDuneHorn(ctx, dest, 293.66, swell, 1.48, 0.1, 0.28);  // D4
    playDuneHorn(ctx, dest, 369.99, swell + 0.05, 1.42, 0.07, 0.3); // F#4 radiant warmth
    playDuneHorn(ctx, dest, 440.0, swell + 0.08, 1.38, 0.085, 0.3); // A4 soaring fifth

    // 5. Haunting desert duduk / vocal phrase echoing above the brass
    playDesertLead(ctx, dest, 440.0, now + 0.24, 0.42, 0.095, 415.3);   // subtle slide -> A4
    playDesertLead(ctx, dest, 466.16, now + 0.64, 0.24, 0.09);          // Bb4 desert sigh
    playDesertLead(ctx, dest, 587.33, now + 0.86, 1.18, 0.115, 523.25); // soar -> D5 horizon

    // 6. Luminous spice-vision oud & harmonic bell bloom over the open fifth
    const shimmerNotes = [293.66, 440.0, 587.33, 739.99, 880.0, 1174.66];
    shimmerNotes.forEach((freq, idx) => {
      const t = swell + 0.08 + idx * 0.095;
      playOudPluck(ctx, dest, freq, t, 0.72, 0.085);
      playSpiceShimmer(ctx, dest, freq, t, 0.95, 0.072);
    });
  } catch {
    // Ignore audio errors
  }
}

// Energetic wooden rattle build-up while a path chest shakes before bursting open
export function playChestShakeSound(enabled: boolean = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const dest = getSfxDestination(ctx);

    const hits = [0, 0.09, 0.17, 0.24, 0.31, 0.37, 0.43, 0.48, 0.53];
    hits.forEach((offset, idx) => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160 + idx * 24, t);
      osc.frequency.exponentialRampToValueAtTime(95 + idx * 14, t + 0.05);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.11 + idx * 0.012, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(t);
      osc.stop(t + 0.065);
    });

    // Subtle rising shimmer tension
    const sweep = ctx.createOscillator();
    const sweepGain = ctx.createGain();
    sweep.type = 'sine';
    sweep.frequency.setValueAtTime(280, now);
    sweep.frequency.exponentialRampToValueAtTime(760, now + 0.62);
    sweepGain.gain.setValueAtTime(0.0001, now);
    sweepGain.gain.linearRampToValueAtTime(0.065, now + 0.54);
    sweepGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.66);
    sweep.connect(sweepGain);
    sweepGain.connect(dest);
    sweep.start(now);
    sweep.stop(now + 0.68);
  } catch {
    // Ignore audio errors
  }
}

// Satisfying golden pop + sparkle fanfare when the chest lid bursts open
export function playChestPopBurstSound(enabled: boolean = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const dest = getSfxDestination(ctx);

    // Warm punchy pop
    playArrakisDrum(ctx, dest, 110, now, 0.34, 0.24);
    const pop = ctx.createOscillator();
    const popGain = ctx.createGain();
    pop.type = 'sine';
    pop.frequency.setValueAtTime(420, now);
    pop.frequency.exponentialRampToValueAtTime(980, now + 0.09);
    popGain.gain.setValueAtTime(0.0001, now);
    popGain.gain.linearRampToValueAtTime(0.18, now + 0.012);
    popGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    pop.connect(popGain);
    popGain.connect(dest);
    pop.start(now);
    pop.stop(now + 0.18);

    // Radiant major chord sparkle
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    chord.forEach((freq, idx) => {
      const t = now + 0.04 + idx * 0.055;
      playOudPluck(ctx, dest, freq, t, 0.5, 0.11);
      playSpiceShimmer(ctx, dest, freq, t, 0.72, 0.085);
    });
  } catch {
    // Ignore audio errors
  }
}

// Bright crystalline chime when each loot card pops in
export function playLootChimeSound(enabled: boolean = true, rarityBoost: number = 0): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const dest = getSfxDestination(ctx);
    const base = 587.33 * Math.pow(1.06, Math.min(6, Math.max(0, rarityBoost)));
    [base, base * 1.25].forEach((freq, idx) => {
      const t = now + idx * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  } catch {
    // Ignore audio errors
  }
}

// Crisp coin/bean clink for shop purchases and claiming Season Pass tiers
export function playBeanPurchaseSound(enabled: boolean = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const dest = getSfxDestination(ctx);
    const notes = [880, 1174.66, 1567.98];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.045;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.12, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(t);
      osc.stop(t + 0.22);
    });
  } catch {
    // Ignore audio errors
  }
}

// Soft cozy wooden thunk when placing/toggling a café decoration
export function playCafePlaceSound(enabled: boolean = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const dest = getSfxDestination(ctx);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.08);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.13, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.16);
  } catch {
    // Ignore audio errors
  }
}

// Solid wooden plank thud + subtle bright chime when laying a bridge plank over the frozen lake
export function playPlankPlaceSound(enabled: boolean = true, streak: number = 1): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const dest = getSfxDestination(ctx);
    const pitchLift = Math.min(streak, 6) * 24;

    // 1. Warm wooden plank drop thud
    const wood = ctx.createOscillator();
    const woodGain = ctx.createGain();
    wood.type = 'triangle';
    wood.frequency.setValueAtTime(195 + pitchLift * 0.25, now);
    wood.frequency.exponentialRampToValueAtTime(78, now + 0.085);
    woodGain.gain.setValueAtTime(0.0001, now);
    woodGain.gain.linearRampToValueAtTime(0.22, now + 0.006);
    woodGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.11);
    wood.connect(woodGain);
    woodGain.connect(dest);
    wood.start(now);
    wood.stop(now + 0.12);

    // 2. Crisp frosty sparkle confirmation
    const bell = ctx.createOscillator();
    const bellGain = ctx.createGain();
    bell.type = 'sine';
    bell.frequency.setValueAtTime(523.25 + pitchLift, now + 0.045);
    bell.frequency.exponentialRampToValueAtTime(659.25 + pitchLift, now + 0.16);
    bellGain.gain.setValueAtTime(0.0001, now + 0.045);
    bellGain.gain.linearRampToValueAtTime(0.11, now + 0.06);
    bellGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.28);
    bell.connect(bellGain);
    bellGain.connect(dest);
    bell.start(now + 0.045);
    bell.stop(now + 0.3);
  } catch {
    // Ignore audio errors
  }
}

// Sharp crystalline fracture snap when ice cracks under the bridge
export function playIceCrackSound(enabled: boolean = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const dest = getKeyTapDestination(ctx);

    // 1. Short high crystalline noise burst snaps like splitting ice
    const crunchBuf = getCrunchNoiseBuffer(ctx);
    if (crunchBuf && typeof ctx.createBufferSource === 'function') {
      const snaps = [
        { offset: 0.0, freq: 3400, q: 2.2, gain: 0.2, dur: 0.036 },
        { offset: 0.042, freq: 2650, q: 1.9, gain: 0.16, dur: 0.038 },
        { offset: 0.095, freq: 1920, q: 1.5, gain: 0.12, dur: 0.042 },
      ];
      snaps.forEach((s) => {
        const src = ctx.createBufferSource();
        src.buffer = crunchBuf;
        const hp = ctx.createBiquadFilter();
        hp.type = 'bandpass';
        hp.frequency.setValueAtTime(s.freq, now + s.offset);
        hp.Q.value = s.q;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now + s.offset);
        g.gain.linearRampToValueAtTime(s.gain, now + s.offset + 0.002);
        g.gain.exponentialRampToValueAtTime(0.0005, now + s.offset + s.dur);
        src.connect(hp);
        hp.connect(g);
        g.connect(dest);
        src.start(now + s.offset);
        if (typeof src.stop === 'function') {
          src.stop(now + s.offset + s.dur + 0.01);
        }
      });
    }

    // 2. Low icy rumble underneath
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(140, now);
    sub.frequency.exponentialRampToValueAtTime(52, now + 0.26);
    subGain.gain.setValueAtTime(0.0001, now);
    subGain.gain.linearRampToValueAtTime(0.16, now + 0.015);
    subGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.28);
    sub.connect(subGain);
    subGain.connect(getSfxDestination(ctx));
    sub.start(now);
    sub.stop(now + 0.3);
  } catch {
    // Ignore audio errors
  }
}
