import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

function pinIcon() {
  return L.divIcon({
    className: 'bpin', iconSize: [30, 42], iconAnchor: [15, 41],
    html: '<svg width="30" height="42" viewBox="0 0 30 42" xmlns="http://www.w3.org/2000/svg"><path d="M15 1C7.3 1 1 7.2 1 14.8 1 25 15 41 15 41s14-16 14-26.2C29 7.2 22.7 1 15 1z" fill="#B0392B" stroke="#7a241a" stroke-width="1.5"/><circle cx="15" cy="14.5" r="5" fill="#F1EEE3"/></svg>'
  });
}

export default function MapPanel({ pt, onPick, planXyz }) {
  const elRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const ctlRef = useRef(null);
  const planRef = useRef(null);
  const [failed, setFailed] = useState(false);
  const [mLat, setMLat] = useState('');
  const [mLon, setMLon] = useState('');

  // init once
  useEffect(() => {
    if (!elRef.current || mapRef.current) return;
    try {
      const osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        { maxZoom: 19, attribution: '© OpenStreetMap contributors' });
      const map = L.map(elRef.current, { zoomControl: true, layers: [osm] }).setView([12.9, 77.6], 11);
      // ISRO Bhuvan Karnataka LULC — host + layer verified via GetCapabilities/GetMap, 02-Jul-2026.
      const bhuvan = L.tileLayer.wms('https://bhuvan-vec1.nrsc.gov.in/bhuvan/wms', {
        layers: 'basemap:KA_LULC', format: 'image/png', transparent: true, opacity: 0.55,
        attribution: '© NRSC / ISRO Bhuvan (indicative LULC)'
      });
      ctlRef.current = L.control.layers({ OpenStreetMap: osm },
        { 'Bhuvan land-use (Karnataka, indicative)': bhuvan }, { collapsed: false }).addTo(map);
      map.on('click', e => onPick(e.latlng.lat, e.latlng.lng));
      mapRef.current = map;
    } catch (err) {
      console.warn('map init failed', err);
      setFailed(true);
    }
    return () => { if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; } };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // pin + recentre on point change
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !pt) return;
    if (markerRef.current) markerRef.current.setLatLng([pt.lat, pt.lon]);
    else markerRef.current = L.marker([pt.lat, pt.lon], { icon: pinIcon() }).addTo(map);
    map.setView([pt.lat, pt.lon], Math.max(map.getZoom(), 14));
  }, [pt]);

  // master-plan sheet overlay lifecycle
  useEffect(() => {
    const map = mapRef.current, ctl = ctlRef.current;
    if (!map || !ctl) return;
    if (planRef.current) {
      try { map.removeLayer(planRef.current); ctl.removeLayer(planRef.current); } catch (e) { /* noop */ }
      planRef.current = null;
    }
    if (!planXyz) return;
    planRef.current = L.tileLayer(planXyz[1], {
      maxZoom: 19, opacity: .75,
      attribution: 'Plan sheet: planning authority · georef: Mapwarper community'
    });
    ctl.addOverlay(planRef.current, 'Master-plan sheet: ' + planXyz[0]);
  }, [planXyz]);

  function useManual() {
    const la = parseFloat(mLat), lo = parseFloat(mLon);
    if (isNaN(la) || isNaN(lo)) { alert('Enter valid numeric latitude and longitude.'); return; }
    if ((la < 6 || la > 38 || lo < 67 || lo > 98) &&
      !confirm('These coordinates look outside India. Continue anyway?')) return;
    onPick(la, lo);
  }

  if (failed) {
    return (
      <div className="mapfallback">
        <h4>Map blocked here — enter coordinates instead</h4>
        <p>The interactive map could not initialise. The full dossier still works — search a place above, or type a lat/long below.</p>
        <div className="row">
          <input type="number" step="0.00001" placeholder="Latitude e.g. 12.8951" value={mLat} onChange={e => setMLat(e.target.value)} />
          <input type="number" step="0.00001" placeholder="Longitude e.g. 77.6446" value={mLon} onChange={e => setMLon(e.target.value)} />
          <button className="btn" style={{ flex: 'none' }} onClick={useManual}>Use</button>
        </div>
        <small>Tip: long-press your spot in Google Maps to copy its coordinates, then paste here.</small>
      </div>
    );
  }
  return <div id="map" ref={elRef} />;
}
