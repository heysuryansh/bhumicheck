/* Icons from Lucide (lucide.dev, ISC licence). Take new ones from there too, so they all match. */
const PATHS = {
  alert: 'm21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3M12 9v4M12 17h.01',
  external: 'M7 7h10v10M7 17 17 7',
  close: 'M18 6 6 18M6 6l12 12',
  locate: 'M2 12h3M19 12h3M12 2v3M12 19v3M19 12a7 7 0 1 1-14 0 7 7 0 0 1 14 0z'
};

/* Without a label the icon is decoration and screen readers skip it */
export default function Icon({ name, label, className = '' }) {
  return (
    <svg className={`icon ${className}`} viewBox="0 0 24 24" {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
      <path d={PATHS[name]} />
    </svg>
  );
}
