import { useCallback, useEffect, useRef } from "react";

interface SirenNodes {
  ctx: AudioContext;
  oscillator: OscillatorNode;
  gain: GainNode;
  lfo: OscillatorNode;
  lfoGain: GainNode;
}

export function useSiren(volume: number) {
  const nodesRef = useRef<SirenNodes | null>(null);
  const playingRef = useRef(false);
  const volumeRef = useRef(volume);

  useEffect(() => {
    volumeRef.current = volume;
    if (nodesRef.current && playingRef.current) {
      nodesRef.current.gain.gain.setTargetAtTime(volume, nodesRef.current.ctx.currentTime, 0.05);
    }
  }, [volume]);

  const stop = useCallback(() => {
    const nodes = nodesRef.current;
    if (!nodes) {
      playingRef.current = false;
      return;
    }
    try {
      nodes.gain.gain.cancelScheduledValues(nodes.ctx.currentTime);
      nodes.gain.gain.setTargetAtTime(0, nodes.ctx.currentTime, 0.05);
      nodes.oscillator.stop(nodes.ctx.currentTime + 0.2);
      nodes.lfo.stop(nodes.ctx.currentTime + 0.2);
      setTimeout(() => {
        nodes.ctx.close().catch(() => {});
      }, 300);
    } catch {
      // already stopped
    }
    nodesRef.current = null;
    playingRef.current = false;
  }, []);

  const start = useCallback(() => {
    if (playingRef.current) return;
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioContextClass();

    const oscillator = ctx.createOscillator();
    oscillator.type = "sawtooth";

    const lfo = ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 1.4;

    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 350;

    lfo.connect(lfoGain);
    lfoGain.connect(oscillator.frequency);
    oscillator.frequency.value = 900;

    const gain = ctx.createGain();
    gain.gain.value = 0;

    oscillator.connect(gain);
    gain.connect(ctx.destination);

    oscillator.start();
    lfo.start();
    gain.gain.setTargetAtTime(volumeRef.current, ctx.currentTime, 0.05);

    nodesRef.current = { ctx, oscillator, gain, lfo, lfoGain };
    playingRef.current = true;
  }, []);

  useEffect(() => {
    return () => {
      stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { start, stop };
}
