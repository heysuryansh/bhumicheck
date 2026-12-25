import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { t } from '../lib/i18n.js';

const BHOPAL = [23.235, 77.425];

const pinIcon = () => L.divIcon({
  className: 'bpin', iconSize: [30, 42], iconAnchor: [15, 41],
  html: '<svg width="30" height="42" viewBox="0 0 30 42" xmlns="http://www.w3.org/2000/svg"><path d="M15 1C7.3 1 1 7.2 1 14.8 1 25 15 41 15 41s14-16 14-26.2C29 7.2 22.7 1 15 1z" fill="#1B0529" stroke="#fff" stroke-width="1.5"/><circle cx="15" cy="14.5" r="5.5" fill="#7AF1B7"/></svg>'
});

const LAYERS = {
  landuse: layer => L.tileLayer.wms('https://bhuvan-vec1.nrsc.gov.in/bhuvan/wms', {
    layers: layer, format: 'image/png', transparent: true, opacity: 0.6, attribution: '© NRSC / ISRO Bhuvan'
  }),
  plan: url => L.tileLayer(url, { maxZoom: 19, opacity: 0.75, attribution: 'Plan: planning authority, placed by Mapwarper' })
};

function mark(layer, points, className) {
  layer.clearLayers();
  points.forEach(p => {
    const el = document.createElement('span'); // map data is untrusted text, so never pass it as HTML
    el.textContent = p.text;
    L.circleMarker([p.lat, p.lon], { radius: 7, weight: className === 'ring' ? 3 : 2, fillOpacity: 1, className }).bindTooltip(el).addTo(layer);
  });
}

/* overlays: [{id, label, src, key?}] for this place. shown: {id: true} */
export default function MapPanel({ pt, onPick, places, projects, overlays, shown, setShown }) {
  const elRef = useRef(null), mapRef = useRef(null), markerRef = useRef(null), dotsRef = useRef(null), ringsRef = useRef(null);
  const pickRef = useRef(onPick);
  const [failed, setFailed] = useState(false);
  useEffect(() => { pickRef.current = onPick; });

  useEffect(() => {
    if (!elRef.current || mapRef.current) return;
    const resize = new ResizeObserver(() => mapRef.current?.invalidateSize());
    try {
      const map = L.map(elRef.current).setView(BHOPAL, 12);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap contributors' }).addTo(map);
      map.on('click', e => { const c = e.latlng.wrap(); pickRef.current(c.lat, c.lng); });
      dotsRef.current = L.layerGroup().addTo(map);
      ringsRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;
      resize.observe(elRef.current); // the map changes size when the start panel turns into the report
    } catch (err) {
      console.warn('map init failed', err);
      setFailed(true);
    }
    return () => { resize.disconnect(); mapRef.current?.remove(); mapRef.current = null; markerRef.current = null; };
  }, []);

  // pin
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    markerRef.current?.remove();
    markerRef.current = null;
    if (!pt) return;
    markerRef.current = L.marker([pt.lat, pt.lon], { icon: pinIcon(), keyboard: false, interactive: false }).addTo(map);
    map.setView([pt.lat, pt.lon], Math.max(map.getZoom(), 14));
  }, [pt]);

  // nearby places
  useEffect(() => {
    if (mapRef.current) mark(dotsRef.current, places.map(p => ({ ...p, text: `${p.name} (${p.one})` })), 'dot');
  }, [places]);

  // registered projects
  useEffect(() => {
    if (mapRef.current) mark(ringsRef.current, projects.map(p => ({ ...p, text: t('{name} (registered project)', { name: p.name }) })), 'ring');
  }, [projects]);

  // overlays
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const on = overlays.filter(o => shown[o.id]).map(o => LAYERS[o.id](o.src).addTo(map));
    return () => on.forEach(l => l.remove());
  }, [overlays, shown]);

  if (failed) return <div className="failed">{t('The map did not load. Search still works, and you can paste coordinates such as 23.2119, 77.4340 into the search box.')}</div>;
  return (
    <>
      <div id="map" ref={elRef} role="region" aria-label={t('Map')} />
      {overlays.map(o => (
        <div key={o.id}>
          <label className="layer">
            <input type="checkbox" checked={!!shown[o.id]} onChange={e => setShown(s => ({ ...s, [o.id]: e.target.checked }))} />
            {o.label}
          </label>
          {shown[o.id] && o.key && <p className="hint">{o.key}</p>}
        </div>
      ))}
    </>
  );
}
