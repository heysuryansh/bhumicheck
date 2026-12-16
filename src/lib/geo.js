export function dist(lat1, lon1, lat2, lon2) {
  const R = 6371, dLat = (lat2 - lat1) * Math.PI / 180, dLon = (lon2 - lon1) * Math.PI / 180,
    s = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

export function aqiClass(v) {
  if (v == null) return ['info', '—'];
  if (v <= 50) return ['good', 'Good'];
  if (v <= 100) return ['mod', 'Moderate'];
  if (v <= 150) return ['bad', 'Unhealthy (sensitive)'];
  if (v <= 200) return ['bad', 'Unhealthy'];
  return ['bad', 'Very Unhealthy'];
}

export const fmtKm = d => (d < 1 ? Math.round(d * 1000) + ' m' : d.toFixed(1) + ' km');
