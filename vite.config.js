import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Content security policy for the built site: only this app's own files may run,
// and the page may only talk to the data sources it actually uses.
const CSP = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src https://fonts.gstatic.com",
  "img-src 'self' data: blob: https://*.tile.openstreetmap.org https://bhuvan-vec1.nrsc.gov.in https://mapwarper.net",
  "connect-src 'self' https://nominatim.openstreetmap.org https://api.open-meteo.com https://air-quality-api.open-meteo.com https://geocoding-api.open-meteo.com https://overpass-api.de https://overpass.kumi.systems https://bhuvan-vec1.nrsc.gov.in",
  "base-uri 'self'",
  "form-action 'none'",
  "object-src 'none'"
].join('; ');

const csp = {
  name: 'csp-meta',
  apply: 'build',
  transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' }]
};

export default defineConfig({ base: './', plugins: [react(), csp] });
