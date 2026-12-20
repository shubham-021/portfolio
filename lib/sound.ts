export type SoundName =
  | 'click'
  | 'play'
  | 'shoot'
  | 'explode'
  | 'project_click'
  | 'general_click';

const SOUND_URLS: Record<SoundName, string> = {
  click: '/click.wav',
  play: '/play.wav',
  shoot: '/shoot.wav',
  explode: '/explode.wav',
  project_click: '/project_click.wav',
  general_click: '/general_click.wav',
};

const SOUND_VOLUMES: Record<SoundName, number> = {
  click: 0.55,
  play: 0.55,
  shoot: 0.18,
  explode: 0.38,
  project_click: 0.45,
  general_click: 0.42,
};

const MUTE_STORAGE_KEY = 'portfolio-sound-muted-v1';

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
const rawBufferCache = new Map<SoundName, ArrayBuffer>();
const decodedBufferCache = new Map<SoundName, AudioBuffer>();
const fetchPromises = new Map<SoundName, Promise<ArrayBuffer | null>>();
const decodePromises = new Map<SoundName, Promise<AudioBuffer | null>>();

let cachedMuted: boolean | null = null;
const listeners = new Set<() => void>();

function readStoredMuted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(MUTE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function isSoundMuted(): boolean {
  if (cachedMuted === null) {
    cachedMuted = readStoredMuted();
  }
  return cachedMuted;
}

export function setSoundMuted(muted: boolean): void {
  cachedMuted = muted;
  if (masterGain) {
    masterGain.gain.value = muted ? 0 : 1;
  }
  try {
    window.localStorage.setItem(MUTE_STORAGE_KEY, muted ? '1' : '0');
  } catch {
    // Ignore storage quota/privacy failures.
  }
  listeners.forEach((listener) => listener());
}

export function toggleSoundMuted(): boolean {
  const next = !isSoundMuted();
  setSoundMuted(next);
  if (!next) {
    playSound('click');
  }
  return next;
}

export function subscribeSoundMuted(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = isSoundMuted() ? 0 : 1;
    masterGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function loadRawBuffer(name: SoundName): Promise<ArrayBuffer | null> {
  const existing = rawBufferCache.get(name);
  if (existing) return Promise.resolve(existing);

  const pending = fetchPromises.get(name);
  if (pending) return pending;

  const promise = fetch(SOUND_URLS[name])
    .then((res) => (res.ok ? res.arrayBuffer() : null))
    .then((buf) => {
      if (buf) rawBufferCache.set(name, buf);
      return buf;
    })
    .catch(() => null);

  fetchPromises.set(name, promise);
  return promise;
}

function decodeSound(name: SoundName, ctx: AudioContext): Promise<AudioBuffer | null> {
  const existing = decodedBufferCache.get(name);
  if (existing) return Promise.resolve(existing);

  const pending = decodePromises.get(name);
  if (pending) return pending;

  const promise = loadRawBuffer(name)
    .then((raw) => {
      if (!raw) return null;
      // slice(0) avoids detaching the cached ArrayBuffer during decodeAudioData.
      return ctx.decodeAudioData(raw.slice(0));
    })
    .then((decoded) => {
      if (decoded) decodedBufferCache.set(name, decoded);
      return decoded;
    })
    .catch(() => null);

  decodePromises.set(name, promise);
  return promise;
}

function playDecoded(
  ctx: AudioContext,
  buffer: AudioBuffer,
  name: SoundName,
  volumeScale = 1
): void {
  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  gain.gain.value = SOUND_VOLUMES[name] * volumeScale;
  source.buffer = buffer;
  source.connect(gain);
  gain.connect(masterGain ?? ctx.destination);
  source.start(0);
}

export function preloadSounds(): void {
  if (typeof window === 'undefined') return;
  loadRawBuffer('click');
  loadRawBuffer('play');
  loadRawBuffer('shoot');
  loadRawBuffer('explode');
  loadRawBuffer('project_click');
  loadRawBuffer('general_click');
}

export function playSound(name: SoundName, volumeScale = 1): void {
  if (typeof window === 'undefined' || isSoundMuted()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  if (name === 'play') {
    decodeSound('shoot', ctx);
    decodeSound('explode', ctx);
  }

  const cached = decodedBufferCache.get(name);
  if (cached) {
    playDecoded(ctx, cached, name, volumeScale);
    return;
  }

  const decode = decodeSound(name, ctx);
  // Skip deferred playback for rapid gameplay SFX so they never burst late after decode.
  if (name === 'shoot' || name === 'explode') return;
  decode.then((buffer) => {
    if (buffer && !isSoundMuted()) {
      playDecoded(ctx, buffer, name, volumeScale);
    }
  });
}
