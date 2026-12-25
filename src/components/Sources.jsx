import Section, { Ext } from './Section.jsx';
import { SOURCES } from '../lib/projects.js';
import { t } from '../lib/i18n.js';

export default function Sources() {
  return (
    <Section id="sources" title={t('Where this comes from')}>
      <ul className="sources">
        <li><b>{t('Air, weather and land height:')}</b> Open-Meteo (CC BY-NC 4.0)</li>
        <li><b>{t('Places and amenities:')}</b> © OpenStreetMap contributors (ODbL)</li>
        <li><b>{t('Current land use:')}</b> ISRO Bhuvan, © NRSC/ISRO</li>
        <li><b>{t('Plan scans:')}</b> {t("planning authorities, placed on the map by the Mapwarper community and V. Phadke's Master Plan Viewer")}</li>
        <li><b>{t('RERA portals:')}</b> {t("compared with the housing ministry's list in December 2026")}</li>
        <li><b>{t('Registered projects:')}</b> {Object.values(SOURCES).map((s, i) => <span key={s.name}>{i > 0 && ', '}<Ext href={s.url}>{s.name}</Ext> © {s.by} ({s.licence})</span>)}</li>
      </ul>
      <p className="hint">{t('General information, not legal, financial or title advice.')}</p>
    </Section>
  );
}
