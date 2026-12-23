import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { RISK_TIER_COLORS } from '@/lib/counties';

// Public GeoJSON of Kenya counties — geoBoundaries ADM1
const KENYA_COUNTIES_GEOJSON =
  'https://raw.githubusercontent.com/wmgeolab/geoBoundaries/main/releaseData/gbOpen/KEN/ADM1/geoBoundaries-KEN-ADM1_simplified.geojson';

function normalizeCountyName(name) {
  if (!name) return '';
  return name
    .toLowerCase()
    .replace(/'/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export default function RiskMap({ riskScores, incidents = [] }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const geoLayerRef = useRef(null);
  const markerLayerRef = useRef(null);

  // Init map once
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;
    const map = L.map(mapRef.current).setView([-0.0236, 37.9062], 6);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);
    mapInstanceRef.current = map;
    markerLayerRef.current = L.layerGroup().addTo(map);
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Load + style GeoJSON when riskScores change
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    // Build lookup: normalized county name → { risk_tier, risk_score, drivers }
    const lookup = new Map();
    for (const r of riskScores) {
      const key = normalizeCountyName(r.county);
      const prev = lookup.get(key);
      if (!prev || (r.risk_score || 0) > (prev.risk_score || 0)) {
        lookup.set(key, r);
      }
    }

    const applyLayer = (geojson) => {
      if (geoLayerRef.current) {
        map.removeLayer(geoLayerRef.current);
      }
      const layer = L.geoJSON(geojson, {
        style: (feature) => {
          const name = feature.properties?.shapeName || feature.properties?.NAME_1 || feature.properties?.name || '';
          const risk = lookup.get(normalizeCountyName(name));
          const tier = risk?.risk_tier || 'low';
          const color = RISK_TIER_COLORS[tier] || '#10b981';
          return {
            fillColor: color,
            weight: 1,
            opacity: 0.7,
            color: '#1e293b',
            fillOpacity: 0.55,
          };
        },
        onEachFeature: (feature, layer) => {
          const name = feature.properties?.shapeName || feature.properties?.NAME_1 || feature.properties?.name || 'Unknown';
          const risk = lookup.get(normalizeCountyName(name));
          const tier = risk?.risk_tier || 'unknown';
          const score = risk?.risk_score;
          const drivers = (risk?.drivers || []).join(', ') || '—';
          const incidentCount = incidents.filter(
            i => normalizeCountyName(i.county) === normalizeCountyName(name)
          ).length;
          layer.bindPopup(`
            <div style="min-width:180px">
              <strong>${name}</strong><br/>
              <span style="text-transform:uppercase;font-size:.75rem;font-weight:700;color:${RISK_TIER_COLORS[tier] || '#64748b'}">${tier}</span>
              ${score != null ? `<br/><small>Score: ${score}/100</small>` : ''}
              <br/><small>Drivers: ${drivers}</small>
              <br/><small>Incidents: ${incidentCount}</small>
            </div>
          `);
        },
      }).addTo(map);
      geoLayerRef.current = layer;
    };

    fetch(KENYA_COUNTIES_GEOJSON)
      .then(r => r.json())
      .then(applyLayer)
      .catch(err => {
        console.warn('GeoJSON load failed (falling back to markers only):', err.message);
      });
  }, [riskScores, incidents]);

  // Incident markers
  useEffect(() => {
    if (!markerLayerRef.current) return;
    markerLayerRef.current.clearLayers();
    for (const i of incidents) {
      if (!i.latitude || !i.longitude) continue;
      const color = RISK_TIER_COLORS[i.severity] || '#2563eb';
      const marker = L.circleMarker([i.latitude, i.longitude], {
        radius: 6,
        color,
        fillColor: color,
        fillOpacity: 0.8,
        weight: 2,
      });
      marker.bindPopup(`
        <div style="min-width:180px">
          <strong>${i.title}</strong><br/>
          <small>${i.county || ''}${i.ward ? ' · ' + i.ward : ''}</small><br/>
          <small style="text-transform:uppercase;color:${color};font-weight:700">${i.severity}</small>
          <br/><small>${new Date(i.incident_date).toLocaleDateString()}</small>
        </div>
      `);
      markerLayerRef.current.addLayer(marker);
    }
  }, [incidents]);

  return (
    <div>
      <div className="violence-map" ref={mapRef} />
      <div className="map-legend">
        {['critical', 'high', 'medium', 'low'].map(tier => (
          <span key={tier} className="map-legend-item">
            <span className="dot" style={{ background: RISK_TIER_COLORS[tier] }} />
            {tier.charAt(0).toUpperCase() + tier.slice(1)}
          </span>
        ))}
      </div>
    </div>
  );
}