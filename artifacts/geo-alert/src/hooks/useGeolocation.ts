import { useEffect, useRef, useState } from "react";

export interface GeoState {
  latitude: number | null;
  longitude: number | null;
  accuracy: number | null;
  speed: number | null;
  heading: number | null;
  timestamp: number | null;
  error: string | null;
  permissionDenied: boolean;
  supported: boolean;
}

const initialState: GeoState = {
  latitude: null,
  longitude: null,
  accuracy: null,
  speed: null,
  heading: null,
  timestamp: null,
  error: null,
  permissionDenied: false,
  supported: typeof navigator !== "undefined" && "geolocation" in navigator,
};

export function useGeolocation(active: boolean) {
  const [state, setState] = useState<GeoState>(initialState);
  const watchIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (!active) {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      return;
    }

    if (!initialState.supported) {
      setState((s) => ({ ...s, error: "Geolocation is not supported on this device or browser." }));
      return;
    }

    const onSuccess = (position: GeolocationPosition) => {
      setState({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
        speed: position.coords.speed,
        heading: position.coords.heading,
        timestamp: position.timestamp,
        error: null,
        permissionDenied: false,
        supported: true,
      });
    };

    const onError = (error: GeolocationPositionError) => {
      setState((s) => ({
        ...s,
        error: error.message || "Unable to retrieve location.",
        permissionDenied: error.code === error.PERMISSION_DENIED,
      }));
    };

    watchIdRef.current = navigator.geolocation.watchPosition(onSuccess, onError, {
      enableHighAccuracy: true,
      maximumAge: 1000,
      timeout: 15000,
    });

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, [active]);

  return state;
}
