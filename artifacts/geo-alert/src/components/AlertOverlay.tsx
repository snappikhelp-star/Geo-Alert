import { useEffect, useMemo } from "react";
import { Navigation, TriangleAlert, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCoordinate, formatDistance } from "@/lib/geo";

interface AlertOverlayProps {
  distance: number;
  currentLatitude: number;
  currentLongitude: number;
  targetLatitude: number;
  targetLongitude: number;
  radius: number;
  onStop: () => void;
}

export function AlertOverlay({
  distance,
  currentLatitude,
  currentLongitude,
  targetLatitude,
  targetLongitude,
  radius,
  onStop,
}: AlertOverlayProps) {
  const now = useMemo(() => new Date(), []);

  useEffect(() => {
    const el = document.documentElement;
    if (el.requestFullscreen && !document.fullscreenElement) {
      el.requestFullscreen().catch(() => {});
    }
    return () => {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    };
  }, []);

  const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${targetLatitude},${targetLongitude}`;

  return (
    <div
      className="alarm-flash fixed inset-0 z-[999] flex flex-col items-center justify-center overflow-y-auto px-6 py-10 text-center"
      role="alertdialog"
      aria-live="assertive"
    >
      <div className="flex w-full max-w-md flex-col items-center gap-6 rounded-2xl border-4 border-black/80 bg-black/85 p-8 shadow-2xl backdrop-blur-sm">
        <TriangleAlert className="h-16 w-16 text-yellow-300" strokeWidth={2.5} data-testid="icon-alert-triangle" />
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tight text-yellow-300 sm:text-4xl" data-testid="text-alert-title">
            Target Location Reached
          </h1>
          <p className="mt-2 flex items-center justify-center gap-1.5 text-sm font-medium text-white/70">
            <Volume2 className="h-4 w-4" />
            Siren active — tap Stop Alarm to silence
          </p>
        </div>

        <div className="grid w-full grid-cols-1 gap-3 text-left">
          <div className="rounded-lg border border-white/15 bg-white/5 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-white/50">Distance</p>
            <p className="text-2xl font-bold text-white" data-testid="text-alert-distance">
              {formatDistance(distance)}
            </p>
          </div>
          <div className="rounded-lg border border-white/15 bg-white/5 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-white/50">Your coordinates</p>
            <p className="font-mono text-sm text-white" data-testid="text-alert-current-coords">
              {formatCoordinate(currentLatitude)}, {formatCoordinate(currentLongitude)}
            </p>
          </div>
          <div className="rounded-lg border border-white/15 bg-white/5 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-white/50">Target coordinates</p>
            <p className="font-mono text-sm text-white" data-testid="text-alert-target-coords">
              {formatCoordinate(targetLatitude)}, {formatCoordinate(targetLongitude)}
            </p>
          </div>
          <div className="rounded-lg border border-white/15 bg-white/5 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-white/50">Radius / Time</p>
            <p className="text-sm text-white" data-testid="text-alert-meta">
              {radius} m radius &bull; {now.toLocaleTimeString()}
            </p>
          </div>
        </div>

        <div className="flex w-full flex-col gap-3">
          <Button
            size="lg"
            className="h-16 w-full text-lg font-bold uppercase tracking-wide"
            onClick={onStop}
            data-testid="button-stop-alarm"
          >
            Stop Alarm
          </Button>
          <Button
            size="lg"
            variant="secondary"
            asChild
            className="h-14 w-full gap-2 text-base font-semibold"
            data-testid="button-navigate"
          >
            <a href={mapsUrl} target="_blank" rel="noreferrer">
              <Navigation className="h-5 w-5" />
              Navigate with Google Maps
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
}
