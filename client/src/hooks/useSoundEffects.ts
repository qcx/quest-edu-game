import { useCallback } from 'react';

type SoundEffect = 'click' | 'stage_start' | 'elimination' | 'winner' | 'announce' | 'suspense' | 'grunt' | 'step' | 'whistle' | 'lava' | 'acid' | 'ice' | 'duel';

const SOUND_FILES: Record<SoundEffect, string> = {
  click: '/sounds/sfx_click.wav',
  stage_start: '/sounds/sfx_stage_start.wav',
  elimination: '/sounds/sfx_elimination.wav',
  winner: '/sounds/sfx_winner.wav',
  announce: '/sounds/sfx_announce.wav',
  suspense: '/sounds/sfx_suspense.wav',
  grunt: '/sounds/grunt.wav',
  step: '/sounds/step.wav',
  whistle: '/sounds/whistle.wav',
  lava: '/sounds/sfx_lava.wav',
  acid: '/sounds/sfx_acid.wav',
  ice: '/sounds/sfx_ice.wav',
  duel: '/sounds/sfx_duel.wav',
};

export const useSoundEffects = () => {
  const playSound = useCallback((effect: SoundEffect) => {
    const audio = new Audio(SOUND_FILES[effect]);
    audio.volume = 0.4; // Volume um pouco menor que a música
    audio.play().catch(e => console.log("SFX Play error:", e));
  }, []);

  return { playSound };
};
