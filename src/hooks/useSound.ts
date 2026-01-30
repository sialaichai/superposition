import { useRef, useCallback } from 'react';

export const useSound = () => {
  const audioContextRef = useRef<AudioContext | null>(null);

  const initAudio = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }, []);

  const playTone = useCallback((frequency: number, duration: number, type: OscillatorType = 'square', volume: number = 0.3) => {
    if (!audioContextRef.current) return;
    
    const ctx = audioContextRef.current;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
    
    gainNode.gain.setValueAtTime(volume, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
    
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + duration);
  }, []);

  const playJump = useCallback(() => {
    if (!audioContextRef.current) return;
    const ctx = audioContextRef.current;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    oscillator.type = 'square';
    oscillator.frequency.setValueAtTime(150, ctx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.1);
    
    gainNode.gain.setValueAtTime(0.2, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
    
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.1);
  }, []);

  const playDig = useCallback(() => {
    if (!audioContextRef.current) return;
    const ctx = audioContextRef.current;
    
    // Create noise for digging sound
    const bufferSize = ctx.sampleRate * 0.2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 800;
    
    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
    
    noise.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    noise.start(ctx.currentTime);
  }, []);

  const playCollect = useCallback(() => {
    playTone(880, 0.1, 'sine', 0.3);
    setTimeout(() => playTone(1100, 0.15, 'sine', 0.3), 100);
  }, [playTone]);

  const playCorrect = useCallback(() => {
    playTone(523, 0.1, 'sine', 0.4);
    setTimeout(() => playTone(659, 0.1, 'sine', 0.4), 100);
    setTimeout(() => playTone(784, 0.2, 'sine', 0.4), 200);
  }, [playTone]);

  const playWrong = useCallback(() => {
    playTone(200, 0.3, 'sawtooth', 0.3);
    setTimeout(() => playTone(150, 0.3, 'sawtooth', 0.3), 150);
  }, [playTone]);

  const playEnemyCatch = useCallback(() => {
    playTone(100, 0.5, 'sawtooth', 0.4);
    setTimeout(() => playTone(80, 0.5, 'sawtooth', 0.4), 200);
  }, [playTone]);

  const playLevelComplete = useCallback(() => {
    playTone(523, 0.15, 'sine', 0.4);
    setTimeout(() => playTone(659, 0.15, 'sine', 0.4), 150);
    setTimeout(() => playTone(784, 0.15, 'sine', 0.4), 300);
    setTimeout(() => playTone(1047, 0.3, 'sine', 0.4), 450);
  }, [playTone]);

  const playStep = useCallback(() => {
    playTone(80, 0.05, 'triangle', 0.1);
  }, [playTone]);

  return {
    initAudio,
    playJump,
    playDig,
    playCollect,
    playCorrect,
    playWrong,
    playEnemyCatch,
    playLevelComplete,
    playStep
  };
};
