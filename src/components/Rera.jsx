import { useState } from 'react';
import Section, { Loading, Ext, Row } from './Section.jsx';
import { resolveRERA, RERA_LIST } from '../data/rera.js';
import { RERA_CHECKS } from '../data/checklists.js';
import { placeText } from '../lib/report.js';
import { sourceFor } from '../lib/projects.js';
import Projects from './Projects.jsx';
import CheckGroups, { progress } from './CheckGroups.jsx';
import { t, tx } from '../lib/i18n.js';

export default function Rera({ data, ticks, onTick, onProjects }) {
  const [opened, setOpened] = useState(false);
  const { state, district } = placeText(data);
  const r = resolveRERA(state);
  const source = sourceFor(state);
  let row;
  if (data.P === undefined) row = <Loading>{t('Finding the state portal…')}</Loading>;
  else if (r.type === 'state' || r.type === 'dependent') {
    row = (
      <Row title={r.n} action={<Ext className="btn" href={r.s || r.u}>{t('Open the portal')}</Ext>}>
        {t('Search by project name, builder or RERA number.')}{r.type === 'state' && district && ` ${t('The district is probably {district}.', { district })}`}
      </Row>
    );
  } else if (r.type === 'none') {
    row = (
      <Row title={t('{state} has no RERA portal', { state: t(state) })} action={<Ext className="btn ghost" href={RERA_LIST}>{t('See the official list')}</Ext>}>
        {t('The housing ministry listed none in December 2026. Check approvals with the local planning office and a property lawyer.')}
      </Row>
    );
  } else {
    row = (
      <Row title={t("Find your state's portal")} action={<Ext className="btn" href={RERA_LIST}>{t('See the official list')}</Ext>}>
        {t('We could not tell which state this is. The housing ministry lists every portal.')}
      </Row>
    );
  }
  return (
    <Section id="rera" title={t('RERA registration')} done={progress('rera', RERA_CHECKS, ticks)} onOpen={() => setOpened(true)}>
      <p>{t('RERA is the state regulator for new housing projects. A project above 500 sq m or 8 flats must be registered before it is sold.')}</p>
      {row}
      {opened && source && <Projects key={`${source}${data.lat},${data.lon}`} source={source} lat={data.lat} lon={data.lon} pin={data.P?.address?.postcode} onNear={onProjects} />}
      <CheckGroups list="rera" groups={RERA_CHECKS} ticks={ticks} onTick={onTick} />
      <p className="hint">{tx('If the portal does not open, try {link}.', { link: <Ext href={RERA_LIST}>{t("the ministry's list")}</Ext> })}</p>
    </Section>
  );
}
