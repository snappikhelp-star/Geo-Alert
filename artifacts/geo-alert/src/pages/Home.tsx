import { useCallback, useEffect, useRef, useState } from "react";
import { Compass, Crosshair, MapPin, Navigation, Play, Radar, Square, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { MapView } from "@/components/MapView";
import { AlertOverlay } from "@/components/AlertOverlay";
import { useGeolocation } from "@/hooks/useGeolocation";
import { useWakeLock } from "@/hooks/useWakeLock";
import { useSiren } from "@/hooks/useSiren";
import { useFlashlight } from "@/hooks/useFlashlight";
import { distanceBetween, formatCoordinate, formatDistance, RADIUS_OPTIONS, type RadiusOption } from "@/lib/geo";
import {
  appendHistoryEntry,
  loadRadius,
  loadSettings,
  loadTarget,
  saveRadius,
  saveTarget,
  type TargetLocation,
} from "@/lib/storage";

export default function Home() {
  const { toast } = useToast();
  const settings = loadSettings();

  const [target, setTarget] = useState<TargetLocation | null>(() => loadTarget());
  const [radius, setRadius] = useState<RadiusOption>(() => loadRadius(settings.defaultRadius));
  const [monitoring, setMonitoring] = useState(false);
  const [alarmActive, setAlarmActive] = useState(false);
  const [latInput, setLatInput] = useState(target ? String(target.latitude) : "");
  const [lngInput, setLngInput] = useState(target ? String(target.longitude) : "");

  const geo = useGeolocation(monitoring);
  useWakeLock(monitoring && settings.keepScreenAwake);
  const siren = useSiren(settings.alarmVolume);
  const flashlight = useFlashlight();

  const alarmActiveRef = useRef(alarmActive);
  alarmActiveRef.current = alarmActive;

  const vibrateInterval = useRef<number | null>(null);

  const distance =
    geo.latitude !== null && geo.longitude !== null && target
      ? distanceBetween(geo.latitude, geo.longitude, target.latitude, target.longitude)
      : null;

  const triggerAlarm = useCallback(() => {
    if (alarmActiveRef.current || !target || geo.latitude === null || geo.longitude === null) return;
    setAlarmActive(true);
    siren.start();

    if (settings.vibrationEnabled && "vibrate" in navigator) {
      navigator.vibrate([600, 200]);
      vibrateInterval.current = window.setInterval(() => {
        navigator.vibrate([600, 200]);
      }, 800);
    }

    if (settings.flashlightEnabled) {
      flashlight.start();
    }

    const dist = distanceBetween(geo.latitude, geo.longitude, target.latitude, target.longitude);
    const now = new Date();
    appendHistoryEntry({
      id: `${now.getTime()}`,
      date: now.toLocaleDateString(),
      time: now.toLocaleTimeString(),
      timestamp: now.getTime(),
      distance: dist,
      radius,
      currentLatitude: geo.latitude,
      currentLongitude: geo.longitude,
      targetLatitude: target.latitude,
      targetLongitude: target.longitude,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, geo.latitude, geo.longitude, radius, settings.vibrationEnabled, settings.flashlightEnabled]);

  const stopAlarm = useCallback(() => {
    setAlarmActive(false);
    siren.stop();
    if (vibrateInterval.current !== null) {
      window.clearInterval(vibrateInterval.current);
      vibrateInterval.current = null;
    }
    navigator.vibrate?.(0);
    flashlight.stop();
  }, [siren, flashlight]);

  useEffect(() => {
    if (!monitoring || alarmActive || !target || geo.latitude === null || geo.longitude === null) return;
    const d = distanceBetween(geo.latitude, geo.longitude, target.latitude, target.longitude);
    if (d <= radius) {
      triggerAlarm();
    }
  }, [monitoring, alarmActive, target, geo.latitude, geo.longitude, radius, triggerAlarm]);

  useEffect(() => {
    return () => {
      if (vibrateInterval.current !== null) {
        window.clearInterval(vibrateInterval.current);
      }
    };
  }, []);

  const handleMapClick = (lat: number, lng: number) => {
    const next: TargetLocation = { latitude: lat, longitude: lng, label: "Custom pin" };
    setTarget(next);
    saveTarget(next);
    setLatInput(String(lat.toFixed(6)));
    setLngInput(String(lng.toFixed(6)));
    toast({ title: "Target set", description: `${lat.toFixed(6)}, ${lng.toFixed(6)}` });
  };

  const handleManualSave = () => {
    const lat = parseFloat(latInput);
    const lng = parseFloat(lngInput);
    if (Number.isNaN(lat) || Number.isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      toast({ title: "Invalid coordinates", description: "Enter a valid latitude and longitude.", variant: "destructive" });
      return;
    }
    const next: TargetLocation = { latitude: lat, longitude: lng, label: "Manual entry" };
    setTarget(next);
    saveTarget(next);
    toast({ title: "Target saved", description: `${lat.toFixed(6)}, ${lng.toFixed(6)}` });
  };

  const handleUseCurrentAsTarget = () => {
    if (geo.latitude === null || geo.longitude === null) {
      toast({ title: "Location unavailable", description: "Start monitoring first to get a GPS fix.", variant: "destructive" });
      return;
    }
    const next: TargetLocation = { latitude: geo.latitude, longitude: geo.longitude, label: "Current position" };
    setTarget(next);
    saveTarget(next);
    setLatInput(String(geo.latitude.toFixed(6)));
    setLngInput(String(geo.longitude.toFixed(6)));
  };

  const handleRadiusChange = (value: string) => {
    const r = Number(value) as RadiusOption;
    setRadius(r);
    saveRadius(r);
  };

  const handleStartMonitoring = () => {
    if (!target) {
      toast({ title: "Set a target first", description: "Tap the map or enter coordinates.", variant: "destructive" });
      return;
    }
    setMonitoring(true);
  };

  const handleStopMonitoring = () => {
    setMonitoring(false);
    stopAlarm();
  };

  const userPosition: [number, number] | null =
    geo.latitude !== null && geo.longitude !== null ? [geo.latitude, geo.longitude] : null;
  const targetPosition: [number, number] | null = target ? [target.latitude, target.longitude] : null;

  return (
    <div className="flex h-full flex-col gap-4 p-4 sm:p-6">
      {alarmActive && target && geo.latitude !== null && geo.longitude !== null && (
        <AlertOverlay
          distance={distanceBetween(geo.latitude, geo.longitude, target.latitude, target.longitude)}
          currentLatitude={geo.latitude}
          currentLongitude={geo.longitude}
          targetLatitude={target.latitude}
          targetLongitude={target.longitude}
          radius={radius}
          onStop={stopAlarm}
        />
      )}

      <Card className="relative h-[42vh] min-h-[280px] overflow-hidden rounded-2xl border-2 p-0 sm:h-[48vh]" data-testid="card-map">
        <MapView userPosition={userPosition} targetPosition={targetPosition} radius={radius} onMapClick={handleMapClick} />
        <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2 rounded-full bg-black/80 px-3 py-1.5 text-xs font-semibold text-yellow-300 shadow-lg">
          <span className={`h-2 w-2 rounded-full ${monitoring ? "animate-pulse bg-yellow-300" : "bg-white/40"}`} />
          {monitoring ? "Monitoring" : "Idle"}
        </div>
      </Card>

      {geo.error && (
        <Card className="flex items-start gap-3 border-destructive/50 bg-destructive/10 p-4" data-testid="card-geo-error">
          <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
          <div>
            <p className="text-sm font-semibold text-destructive">Location unavailable</p>
            <p className="text-sm text-muted-foreground">
              {geo.permissionDenied
                ? "Location permission was denied. Enable it in your browser/site settings and reload the page."
                : geo.error}
            </p>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card className="p-4" data-testid="card-live-status">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-muted-foreground">
            <Radar className="h-4 w-4" /> Live status
          </h2>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            <div>
              <dt className="text-xs text-muted-foreground">Distance</dt>
              <dd className="text-lg font-bold" data-testid="text-distance">
                {distance !== null ? formatDistance(distance) : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Accuracy</dt>
              <dd className="font-mono text-sm" data-testid="text-accuracy">
                {geo.accuracy !== null ? `±${Math.round(geo.accuracy)} m` : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Speed</dt>
              <dd className="font-mono text-sm" data-testid="text-speed">
                {geo.speed !== null && geo.speed !== undefined ? `${(geo.speed * 3.6).toFixed(1)} km/h` : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Heading</dt>
              <dd className="flex items-center gap-1 font-mono text-sm" data-testid="text-heading">
                <Compass className="h-3.5 w-3.5" />
                {geo.heading !== null && geo.heading !== undefined ? `${Math.round(geo.heading)}°` : "—"}
              </dd>
            </div>
            <div className="col-span-2 border-t border-border pt-3">
              <dt className="text-xs text-muted-foreground">Your coordinates</dt>
              <dd className="font-mono text-sm" data-testid="text-current-coords">
                {geo.latitude !== null && geo.longitude !== null
                  ? `${formatCoordinate(geo.latitude)}, ${formatCoordinate(geo.longitude)}`
                  : "—"}
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="text-xs text-muted-foreground">Target coordinates</dt>
              <dd className="font-mono text-sm" data-testid="text-target-coords">
                {target ? `${formatCoordinate(target.latitude)}, ${formatCoordinate(target.longitude)}` : "Not set"}
              </dd>
            </div>
          </dl>
        </Card>

        <Card className="p-4" data-testid="card-target-setup">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-muted-foreground">
            <MapPin className="h-4 w-4" /> Target location
          </h2>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label htmlFor="lat-input" className="text-xs">
                Latitude
              </Label>
              <Input
                id="lat-input"
                inputMode="decimal"
                value={latInput}
                onChange={(e) => setLatInput(e.target.value)}
                placeholder="0.000000"
                data-testid="input-latitude"
              />
            </div>
            <div>
              <Label htmlFor="lng-input" className="text-xs">
                Longitude
              </Label>
              <Input
                id="lng-input"
                inputMode="decimal"
                value={lngInput}
                onChange={(e) => setLngInput(e.target.value)}
                placeholder="0.000000"
                data-testid="input-longitude"
              />
            </div>
          </div>
          <div className="mt-2 flex gap-2">
            <Button variant="secondary" className="flex-1" onClick={handleManualSave} data-testid="button-save-target">
              Save target
            </Button>
            <Button variant="outline" size="icon" onClick={handleUseCurrentAsTarget} title="Use current position" data-testid="button-use-current">
              <Crosshair className="h-4 w-4" />
            </Button>
          </div>

          <div className="mt-4">
            <Label className="text-xs">Radius</Label>
            <RadioGroup
              value={String(radius)}
              onValueChange={handleRadiusChange}
              className="mt-2 grid grid-cols-5 gap-2"
              data-testid="group-radius"
            >
              {RADIUS_OPTIONS.map((r) => (
                <div key={r}>
                  <RadioGroupItem value={String(r)} id={`radius-${r}`} className="peer sr-only" />
                  <Label
                    htmlFor={`radius-${r}`}
                    className="flex h-10 cursor-pointer items-center justify-center rounded-md border border-input text-xs font-semibold peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary peer-data-[state=checked]:text-primary-foreground"
                    data-testid={`label-radius-${r}`}
                  >
                    {r}m
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>
        </Card>
      </div>

      <div className="flex gap-3">
        {!monitoring ? (
          <Button size="lg" className="h-16 flex-1 gap-2 text-lg font-bold" onClick={handleStartMonitoring} data-testid="button-start-monitoring">
            <Play className="h-5 w-5" /> Start Monitoring
          </Button>
        ) : (
          <Button size="lg" variant="destructive" className="h-16 flex-1 gap-2 text-lg font-bold" onClick={handleStopMonitoring} data-testid="button-stop-monitoring">
            <Square className="h-5 w-5" /> Stop Monitoring
          </Button>
        )}
        {target && (
          <Button
            asChild
            size="lg"
            variant="outline"
            className="h-16 gap-2 px-5 text-base font-semibold"
            data-testid="button-open-navigation"
          >
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${target.latitude},${target.longitude}`}
              target="_blank"
              rel="noreferrer"
            >
              <Navigation className="h-5 w-5" />
              <span className="hidden sm:inline">Navigate</span>
            </a>
          </Button>
        )}
      </div>
    </div>
  );
}
