import {useEffect, useState} from 'react';
import {Download, X} from 'lucide-react';
import {dbPromise, getLastBackupExport} from '../db';
import {backupReminderDue, backupReminderInterval, backupReminderKey} from '../backup';
import './BackupStatus.css';

export default function BackupReminder({onOpen, revision}: {onOpen: () => void; revision: unknown}) {
  const [state, setState] = useState<{lastExport: string | null; hasData: boolean}>();
  const [dismissedUntil, setDismissedUntil] = useState(() => {
    try {return Number(localStorage.getItem(backupReminderKey)) || 0;} catch {return 0;}
  });
  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const db = await dbPromise;
        const stores = ['foods', 'entries', 'weights', 'notes', 'drinks', 'plans', 'templates'];
        const tx = db.transaction(stores);
        const [lastExport, counts] = await Promise.all([getLastBackupExport(), Promise.all(stores.map(store => tx.objectStore(store).count()))]);
        if (active) setState({lastExport, hasData: counts.some(count => count > 0)});
      } catch { /* The backup page offers retry if the status cannot be read. */ }
    };
    void refresh();
    window.addEventListener('nutrition-data-changed', refresh);
    window.addEventListener('nutrition-backup-exported', refresh);
    window.addEventListener('nutrition-backup-restored', refresh);
    return () => {active = false;window.removeEventListener('nutrition-data-changed', refresh);window.removeEventListener('nutrition-backup-exported', refresh);window.removeEventListener('nutrition-backup-restored', refresh);};
  }, [revision]);
  if (!state || !backupReminderDue(state.lastExport, state.hasData, dismissedUntil)) return null;
  return <aside className="backup-reminder" aria-label="Datensicherung empfohlen">
    <Download size={18} aria-hidden="true"/><div><strong>Zeit für eine Sicherung</strong>
      <p>{state.lastExport ? 'Dein letzter Sicherungsdownload ist mindestens eine Woche her.' : 'Du hast noch keine Sicherung exportiert.'}</p>
      <button type="button" className="link" onClick={onOpen}>Zur Datensicherung</button></div>
    <button type="button" className="iconbtn" aria-label="Sicherungshinweis für eine Woche ausblenden" onClick={() => {
      const until = Date.now() + backupReminderInterval;setDismissedUntil(until);
      try {localStorage.setItem(backupReminderKey, String(until));} catch { /* Session dismissal still works. */ }
    }}><X size={17}/></button>
  </aside>;
}
