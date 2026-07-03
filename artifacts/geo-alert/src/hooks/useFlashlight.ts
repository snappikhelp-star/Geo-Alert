import { useCallback, useEffect, useRef } from "react";

interface TorchTrack {
  track: MediaStreamTrack;
  stream: MediaStream;
}

export function useFlashlight() {
  const trackRef = useRef<TorchTrack | null>(null);
  const intervalRef = useRef<number | null>(null);
  const onRef = useRef(false);

  const cleanup = useCallback(() => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (trackRef.current) {
      trackRef.current.track
        .applyConstraints({ advanced: [{ torch: false } as unknown as MediaTrackConstraintSet] })
        .catch(() => {});
      trackRef.current.stream.getTracks().forEach((t) => t.stop());
      trackRef.current = null;
    }
    onRef.current = false;
  }, []);

  const start = useCallback(async () => {
    if (trackRef.current) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      const track = stream.getVideoTracks()[0];
      if (!track) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const capabilities = track.getCapabilities?.() as (MediaTrackCapabilities & { torch?: boolean }) | undefined;
      if (!capabilities?.torch) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      trackRef.current = { track, stream };
      intervalRef.current = window.setInterval(() => {
        onRef.current = !onRef.current;
        track
          .applyConstraints({ advanced: [{ torch: onRef.current } as unknown as MediaTrackConstraintSet] })
          .catch(() => {});
      }, 500);
    } catch {
      // Torch API unsupported or permission denied — non-fatal.
    }
  }, []);

  useEffect(() => cleanup, [cleanup]);

  return { start, stop: cleanup };
}
