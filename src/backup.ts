export const validExportTime = (value: unknown): value is string =>
  typeof value === 'string' && value.trim() !== '' && Number.isFinite(Date.parse(value));

export const formatExportTime = (value: string) => new Date(value).toLocaleString('de-DE', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Ljubljana',
});

export const backupReminderKey = 'nutrition-tracker:backup-reminder-dismissed-until';
export const backupReminderInterval = 7 * 24 * 60 * 60 * 1000;
export function backupReminderDue(lastExport: string | null, hasData: boolean, dismissedUntil: number, now = Date.now()) {
  return hasData && !(dismissedUntil > now) && (!lastExport || validExportTime(lastExport) && now - Date.parse(lastExport) >= backupReminderInterval);
}
