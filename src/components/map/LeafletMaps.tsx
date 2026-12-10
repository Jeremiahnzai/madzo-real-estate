/**
 * Leaflet maps (OpenStreetMap tiles, no API key). This module is lazy-loaded
 * so Leaflet only downloads on pages that show a map.
 */
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect } from 'react';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import { Link } from 'react-router-dom';
import type { Property } from '@/types';
import { formatPrice } from '@/lib/format';
import { sizedUrl } from '@/lib/images';

const pin = (variant: 'property' | 'office' = 'property') =>
  L.divIcon({
    className: 'madzo-pin',
    iconSize: [34, 44],
    iconAnchor: [17, 42],
    popupAnchor: [0, -38],
    html: `<svg width="34" height="44" viewBox="0 0 34 44" aria-hidden="true"><path d="M17 1C8.2 1 1 8 1 16.7 1 28.5 17 43 17 43s16-14.5 16-26.3C33 8 25.8 1 17 1Z" class="fill-ocean-900 stroke-ivory" stroke-width="2"/><circle cx="17" cy="16.5" r="${variant === 'office' ? 6.5 : 5}" class="fill-bronze-500"/></svg>`,
  });

const tiles = (
  <TileLayer
    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
  />
);

function FitBounds({ points }: { points: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length === 1) map.setView(points[0], 13);
    else if (points.length > 1) map.fitBounds(L.latLngBounds(points), { padding: [48, 48], maxZoom: 13 });
  }, [map, points]);
  return null;
}

export function PinMap({ lat, lng, label, zoom = 13, variant = 'property' }: { lat: number; lng: number; label: string; zoom?: number; variant?: 'property' | 'office' }) {
  return (
    <MapContainer center={[lat, lng]} zoom={zoom} scrollWheelZoom={false} className="h-full w-full" attributionControl>
      {tiles}
      <Marker position={[lat, lng]} icon={pin(variant)} alt={label} title={label} keyboard>
        <Popup>
          <p className="!m-0 px-3.5 py-3 text-sm text-ink">{label}</p>
        </Popup>
      </Marker>
    </MapContainer>
  );
}

export function PropertiesMap({ properties }: { properties: Property[] }) {
  const points = properties.map((p) => [p.coords.lat, p.coords.lng] as [number, number]);
  return (
    <MapContainer center={[-3.55, 39.9]} zoom={9} scrollWheelZoom={false} className="h-full w-full">
      {tiles}
      <FitBounds points={points} />
      {properties.map((p) => (
        <Marker key={p.id} position={[p.coords.lat, p.coords.lng]} icon={pin()} alt={p.title} title={`${p.title} — ${p.location}`} keyboard>
          <Popup>
            <Link to={`/properties/${p.slug}`} className="block !text-ink no-underline">
              <img src={sizedUrl(p.images[0] ?? '', 480, 300)} alt="" width={240} height={150} className="block h-[150px] w-full object-cover" />
              <span className="block px-3.5 py-3">
                <span className="block text-[11px] uppercase tracking-wide2 text-ink-muted">{p.location} · Demo listing</span>
                <span className="mt-1 block font-display text-xl font-semibold leading-tight text-ocean-900">{p.title}</span>
                <span className="mt-1 block text-[13px] font-semibold">{formatPrice(p)}</span>
                <span className="mt-2 block text-xs text-ocean-700 underline">View property →</span>
              </span>
            </Link>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
