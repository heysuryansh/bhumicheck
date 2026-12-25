import { useState } from 'react';
import { t } from '../lib/i18n.js';
import Scene from './Scene.jsx';

/* The right side of the start panel: the loop, and the six questions it plays through in turn */
export default function Start() {
  const [paused, setPaused] = useState(false);
  const steps = [t('Can it flood?'), t('What is nearby?'), t('How is the air?'), t('Who is the builder?'), t('What will it cost?'), t('Are the papers in order?')];
  return (
    <div className={`show ${paused ? 'is-paused' : ''}`}>
      <Scene />
      <ul className="steps">{steps.map((s, i) => <li key={i} style={{ '--i': i }}>{s}</li>)}</ul>
      <button className="pause" type="button" onClick={() => setPaused(!paused)} aria-label={paused ? t('Play the animation') : t('Pause the animation')}>
        {paused ? t('Play') : t('Pause')}
      </button>
    </div>
  );
}
