import { useEffect, useRef } from "react";
import { MapContainer, Marker, TileLayer, Circle, useMapEvents, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const userIcon = L.divIcon({
  className: "",
  html: `<div style="position:relative;width:22px;height:22px;">
    <div class="target-pulse" style="position:absolute;inset:0;border-radius:9999px;background:hsl(45 97% 54%);"></div>
    <div style="position:absolute;inset:5px;border-radius:9999px;background:hsl(45 97% 54%);border:2px solid #111;"></div>
  </div>`,
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

const targetIcon = L.divIcon({
  className: "",
  html: `<div style="width:26px;height:26px;border-radius:9999px 9999px 9999px 0;background:#111;border:3px solid hsl(45 97% 54%);transform:rotate(45deg);"></div>`,
  iconSize: [26, 26],
  iconAnchor: [13, 26],
});

interface MapViewProps {
  userPosition: [number, number] | null;
  targetPosition: [number, number] | null;
  radius: number;
  onMapClick: (lat: number, lng: number) => void;
}

function ClickHandler({ onMapClick }: { onMapClick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function RecenterOnFirstFix({ position }: { position: [number, number] | null }) {
  const map = useMap();
  const centeredRef = useRef(false);

  useEffect(() => {
    if (position && !centeredRef.current) {
      map.setView(position, 16);
      centeredRef.current = true;
    }
  }, [position, map]);

  return null;
}

export function MapView({ userPosition, targetPosition, radius, onMapClick }: MapViewProps) {
  const center = userPosition ?? targetPosition ?? [20, 0];

  return (
    <MapContainer
      center={center}
      zoom={userPosition || targetPosition ? 16 : 3}
      scrollWheelZoom
      className="h-full w-full"
      data-testid="map-container"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ClickHandler onMapClick={onMapClick} />
      <RecenterOnFirstFix position={userPosition} />
      {userPosition && <Marker position={userPosition} icon={userIcon} />}
      {targetPosition && (
        <>
          <Marker position={targetPosition} icon={targetIcon} />
          <Circle
            center={targetPosition}
            radius={radius}
            pathOptions={{ color: "#f5c518", fillColor: "#f5c518", fillOpacity: 0.15, weight: 2 }}
          />
        </>
      )}
    </MapContainer>
  );
}
