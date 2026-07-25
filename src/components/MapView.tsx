import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { useEffect } from 'react';
import 'leaflet/dist/leaflet.css';
import type { Coords } from '@/lib/geo';

function ClickHandler({ onClick }: { onClick?: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onClick?.(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

// Fix default marker icons (Leaflet's bundler issue)
const defaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});
L.Marker.prototype.options.icon = defaultIcon;

export function makeIcon(color: string, emoji?: string) {
  const html = emoji
    ? `<div style="font-size:18px;transform:translateY(-2px)">${emoji}</div>`
    : `<span style="display:block;width:18px;height:18px;border-radius:50% 50% 50% 0;background:${color};transform:rotate(-45deg);border:2px solid white;box-shadow:0 2px 4px rgba(0,0,0,0.3)"></span>`;
  return L.divIcon({
    html: `<div style="width:30px;height:30px;display:flex;align-items:center;justify-content:center;background:${color};border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.35)"><div style="transform:rotate(45deg)">${html}</div></div>`,
    className: 'safeher-divicon',
    iconSize: [30, 30],
    iconAnchor: [15, 30],
    popupAnchor: [0, -30],
  });
}

export function makeColorIcon(color: string) {
  return L.divIcon({
    html: `<span style="display:block;width:18px;height:18px;border-radius:50%;background:${color};border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.35)"></span>`,
    className: 'safeher-dot',
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  });
}

function Recenter({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, Math.max(map.getZoom(), 13));
  }, [center, map]);
  return null;
}

export function MapView({
  center,
  markers,
  route,
  zoom = 13,
  recenter = false,
  onMapClick,
  className = '',
}: {
  center: [number, number];
  markers?: { position: [number, number]; popup?: string; icon?: L.Icon | L.DivIcon; color?: string }[];
  route?: [number, number][];
  zoom?: number;
  recenter?: boolean;
  onMapClick?: (lat: number, lng: number) => void;
  className?: string;
}) {
  return (
    <MapContainer center={center} zoom={zoom} className={`h-full w-full ${className}`} scrollWheelZoom>
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; OpenStreetMap contributors'
      />
      {recenter && <Recenter center={center} />}
      {onMapClick && <ClickHandler onClick={onMapClick} />}
      {route && route.length > 1 && (
        <Polyline positions={route} pathOptions={{ color: '#8b5cf6', weight: 5, opacity: 0.7, dashArray: '10,8' }} />
      )}
      {markers?.map((m, i) => (
        <Marker key={i} position={m.position} icon={m.icon ?? makeColorIcon(m.color ?? '#8b5cf6')}>
          {m.popup && <Popup>{m.popup}</Popup>}
        </Marker>
      ))}
    </MapContainer>
  );
}

export type { Coords };
export { defaultIcon };
