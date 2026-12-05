import {useImportDialog} from '../hooks/useImportDialog';
import {useDraftGuard} from './UnsavedChangesProvider';
import {formatExportTime} from '../backup';
import './BackupStatus.css';

export type BackupPreview = {data: unknown; exportedAt: string | null; foods: number; recipes: number; entries: number; replaces: string[]};
export default function BackupImportPreview({preview, busy, onClose, onImport, onExport}: {
  preview: BackupPreview; busy: boolean; onClose: () => void; onImport: () => void; onExport: () => void;
}) {
  const guard = useDraftGuard('Sicherungsimport', null, busy, 'backup-import', false);
  const close = () => {if (!guard.confirmLeave()) return false;onClose();return true;};
  const dialog = useImportDialog(close);
  return <div ref={dialog} tabIndex={-1} className="overlay" role="dialog" aria-modal="true" aria-labelledby="backup-preview-title">
    <section className="modal editor"><h2 id="backup-preview-title">Sicherung vor dem Import prüfen</h2>
      <p>{preview.exportedAt ? `Erstellt am ${formatExportTime(preview.exportedAt)} Uhr` : 'Erstellungsdatum nicht angegeben'}</p>
      <dl className="backup-preview__counts"><div><dt>Lebensmittel</dt><dd>{preview.foods}</dd></div><div><dt>Davon Rezepte</dt><dd>{preview.recipes}</dd></div><div><dt>Tagebucheinträge</dt><dd>{preview.entries}</dd></div></dl>
      <p><strong>Diese Sicherung ersetzt deine vorhandenen Lebensmittel und Tagebucheinträge.</strong></p>
      {preview.replaces.length > 0 && <p>Zusätzlich ersetzt: {preview.replaces.join(', ')}.</p>}
      <p className="hint">Bereiche, die in einer älteren Sicherung fehlen, bleiben erhalten. Exportiere deine aktuellen Daten, wenn du sie behalten möchtest.</p>
      <button type="button" className="secondary" disabled={busy} onClick={onExport}>Aktuelle Daten zuerst exportieren</button>
      <div className="backup-preview__actions"><button type="button" className="secondary" disabled={busy} onClick={close}>Abbrechen</button>
        <button type="button" className="primary" disabled={busy} onClick={onImport}>{busy ? 'Wird importiert…' : 'Daten ersetzen und importieren'}</button></div>
    </section>
  </div>;
}
