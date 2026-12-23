export const DEFAULT_CONFIG = {
  enabled: true,
  preset: 'particles', // 'particles' | 'fireworks' | 'flames' | 'magic' | 'rift' | null
  clickPreset: 'ripple', // 'ripple' | 'spark' | 'confetti' | 'magic' | 'pulse' | null
  maxParticles: 150,
  cursorId: null,
};

export const PRESETS = [
  { id: 'particles', label: 'Particles' },
  { id: 'fireworks', label: 'Fireworks' },
  { id: 'flames', label: 'Flames' },
  { id: 'magic', label: 'Magic' },
  { id: 'rift', label: 'Rift' },
];

export const CLICK_PRESETS = [
  { id: 'ripple', label: 'Ripple' },
  { id: 'spark', label: 'Spark' },
  { id: 'confetti', label: 'Confetti' },
  { id: 'magic', label: 'Magic' },
  { id: 'pulse', label: 'Pulse' },
];
