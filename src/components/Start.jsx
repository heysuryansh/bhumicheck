import { useEffect, useRef, useState } from 'react';
import { t } from '../lib/i18n.js';
import Scene from './Scene.jsx';

/* Asked first, so a browser without WebGL never downloads the 3D code */
function has3D() {
  const gl = document.createElement('canvas').getContext('webgl2');
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
  return !!gl;
}

/* The right side of the start panel: a small town that answers the choice on the left, and what the report will cover.
   The still drawing shows first, and stays if the browser cannot draw in 3D. */
export default function Start({ purpose, names }) {
  const canvas = useRef(null), school = useRef(null), hospital = useRef(null), town = useRef(null), now = useRef(purpose);
  const [ready, setReady] = useState(false);
  now.current = purpose;

  useEffect(() => {
    if (!has3D()) return;
    let gone = false;
    const still = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
    const lost = () => setReady(false);
    const el = canvas.current;
    el.addEventListener('webglcontextlost', lost);
    import('../lib/scene3d.js').then(({ createScene }) => {
      if (gone) return;
      town.current = createScene(el, { still, labels: { school: school.current, hospital: hospital.current } });
      town.current.show(now.current);
      setReady(true);
    }).catch(e => console.warn('The 3D picture is not available, so the still one shows.', e));
    return () => { gone = true; el.removeEventListener('webglcontextlost', lost); town.current?.dispose(); town.current = null; };
  }, []);
  useEffect(() => { town.current?.show(purpose); }, [purpose]);

  const near = purpose === 'exploring' || purpose === 'renting';
  return (
    <div className="show">
      <div className={`town ${ready ? 'is-3d' : ''}`} aria-hidden="true">
        <Scene live={{ clouds: 2, floors: purpose === 'buying' ? 4 : 0, ticks: purpose === 'verifying' ? 3 : null, school: near && t('School'), hospital: near && t('Hospital') }} />
        <canvas ref={canvas} />
        <span ref={school}>{t('School')}</span>
        <span ref={hospital}>{t('Hospital')}</span>
      </div>
      <p className="covers" role="status">
        {names ? <><b>{t('Your report will cover')}</b> {names.join(', ')}</> : t('Choose why you are checking. The report then shows only what you need.')}
      </p>
    </div>
  );
}
