import {useMemo, useRef, useState} from 'react';
import {X} from 'lucide-react';
import type {Food} from '../db';
import {getDataRevision} from '../db';
import {basicFoods, basicFoodSourceUrl, basicFoodLicenceUrl, existingBasicFood} from '../basicFoods';
import {addBasicFoods} from '../basicFoodsDb';
import {fmt} from '../nutrition';
import {germanError} from '../german';
import {useImportDialog} from '../hooks/useImportDialog';
import {useDraftState} from './DraftRecoveryProvider';
import {useDraftGuard} from './UnsavedChangesProvider';
import {useToast} from './ToastProvider';
import './BasicFoodLibrary.css';

export default function BasicFoodLibrary({foods, preselectAll, onClose, onAdded}: {
  foods: Food[]; preselectAll: boolean; onClose: () => void; onAdded: () => void;
}) {
  const [selected, setSelected] = useDraftState<string[]>('BasicFoodLibrary:selected', () => preselectAll ? basicFoods.filter(food => !existingBasicFood(food, foods)).map(food => food.code) : []);
  const [search, setSearch] = useDraftState('BasicFoodLibrary:search', '');
  const [category, setCategory] = useDraftState('BasicFoodLibrary:category', 'Alle');
  const [onlyMissing, setOnlyMissing] = useDraftState('BasicFoodLibrary:onlyMissing', false);
  const [selectedView, setSelectedView] = useDraftState('BasicFoodLibrary:selectedView', false);
  const [busy, setBusy] = useState(false);
  const running = useRef(false);
  const list = useRef<HTMLUListElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const selectedViewButton = useRef<HTMLButtonElement>(null);
  const [revision] = useState(getDataRevision);
  const notify = useToast();
  const guard = useDraftGuard('Basislebensmittel-Auswahl', selected, busy, 'basic-foods');
  const close = () => {if (!guard.confirmLeave()) return false;onClose();return true;};
  const dialog = useImportDialog(close);
  const filtered = useMemo(() => basicFoods.filter(food => (category === 'Alle' || food.category === category) &&
    `${food.name} ${(food.aliases ?? []).join(' ')}`.toLocaleLowerCase('de-DE').includes(search.trim().toLocaleLowerCase('de-DE'))), [search, category]);
  const available = filtered.filter(food => !existingBasicFood(food, foods));
  const chosen = selected.filter(code => {const food = basicFoods.find(food => food.code === code);return food && !existingBasicFood(food, foods);});
  const matches = selectedView ? basicFoods.filter(food => chosen.includes(food.code)) : onlyMissing ? available : filtered;

  function changeView(value: boolean) {
    setSelectedView(value);
    body.current?.scrollTo({top:0, behavior:'instant'});
  }

  function toggleFood(code: string, checked: boolean) {
    const index = matches.findIndex(food => food.code === code);
    setSelected(current => checked ? [...new Set([...current,code])] : current.filter(value => value !== code));
    if (selectedView && !checked) window.requestAnimationFrame(() => {
      const inputs = list.current?.querySelectorAll<HTMLInputElement>('input[type=checkbox]:not(:disabled)');
      (inputs?.[Math.min(index, inputs.length - 1)] ?? selectedViewButton.current)?.focus({preventScroll:true});
    });
  }

  async function add() {
    if (running.current || !chosen.length) return;
    running.current = true;setBusy(true);
    try {
      const {added, skipped} = await addBasicFoods(chosen, revision);
      guard.markSaved();onAdded();
      notify(added.length ? `${added.length} Basislebensmittel hinzugefügt.${skipped ? ` ${skipped} bereits vorhandene Lebensmittel übersprungen.` : ''}` : 'Die ausgewählten Basislebensmittel sind bereits vorhanden.', 'success');
    } catch (error) {notify(germanError(error), 'error');}
    finally {running.current = false;setBusy(false);}
  }
  return <div ref={dialog} tabIndex={-1} className="overlay" role="dialog" aria-modal="true" aria-labelledby="basic-library-title">
    <section className="modal basic-library"><div className="basic-library__header"><div><h2 id="basic-library-title">Basislebensmittel hinzufügen</h2><p className="hint">Nur deine Auswahl wird gespeichert. Vorhandene Lebensmittel bleiben erhalten.</p></div>
      <button type="button" className="iconbtn" aria-label="Basislebensmittel schließen" disabled={busy} onClick={close}><X size={18}/></button></div>
      <div className="basic-library__views" role="group" aria-label="Ansicht der Basislebensmittel">
        <button type="button" className="secondary" aria-pressed={!selectedView} disabled={busy} onClick={() => changeView(false)}>Alle Lebensmittel</button>
        <button ref={selectedViewButton} type="button" className="secondary" aria-pressed={selectedView} disabled={busy} onClick={() => changeView(true)}>Ausgewählt ({chosen.length})</button>
      </div>
      <div ref={body} className="basic-library__body">
        <div hidden={selectedView}>
        <div className="basic-library__filters"><label>Suchen<input type="search" aria-label="Basislebensmittel suchen" placeholder="z. B. Ei oder Kartoffeln" disabled={busy} value={search} onChange={event => setSearch(event.target.value)}/></label>
          <label>Kategorie<select aria-label="Basislebensmittel nach Kategorie filtern" value={category} disabled={busy} onChange={event => setCategory(event.target.value)}><option value="Alle">Alle Kategorien</option>{[...new Set(basicFoods.map(food => food.category))].map(group => <option key={group}>{group}</option>)}</select></label></div>
        <label className="basic-library__availability"><input type="checkbox" checked={onlyMissing} disabled={busy} onChange={event => setOnlyMissing(event.target.checked)}/><span>Nur noch nicht vorhandene</span></label>
        </div>
        {selectedView && <p className="hint">Hier siehst du alle ausgewählten Lebensmittel. Du kannst einzelne Häkchen entfernen oder die gesamte Auswahl leeren.</p>}
        <p className="hint">Referenzwerte aus <a href={basicFoodSourceUrl} target="_blank" rel="noreferrer">CoFID 2021</a> pro 100 g essbarem Anteil. Roh und gekocht sind getrennt. Stück- und Portionsgewichte sind Richtwerte und bleiben später frei änderbar.</p>
        <div className="basic-library__selection"><span role="status">{chosen.length} ausgewählt{!selectedView && ` · ${matches.length} Treffer`}</span>
          <div>{!selectedView && <button type="button" className="secondary" disabled={busy || !available.length} onClick={() => setSelected([...new Set([...selected, ...available.map(food => food.code)])])}>{search || category !== 'Alle' || onlyMissing ? 'Treffer auswählen' : 'Alle auswählen'}</button>}
            <button type="button" className="secondary" disabled={busy || !selected.length} onClick={() => {setSelected([]);if (selectedView) window.requestAnimationFrame(() => selectedViewButton.current?.focus({preventScroll:true}));}}>Auswahl leeren</button></div></div>
        <ul ref={list} className="basic-library__list">{matches.map(food => {
          const existing = existingBasicFood(food, foods), checked = !existing && chosen.includes(food.code);
          return <li key={food.code} className={checked ? 'is-selected' : undefined}><label className="basic-library__item">
            <input type="checkbox" aria-label={food.name} disabled={busy || Boolean(existing)} checked={checked} onChange={event => toggleFood(food.code, event.target.checked)}/>
            <span><strong>{food.name}</strong><small>{food.portionName} · ca. {fmt(food.portionGrams)} g · {food.kcal} kcal / 100 g</small>
              {existing && <small className="basic-library__existing">Bereits vorhanden: {existing.name}</small>}</span></label>
            <details><summary>Nährwerte ansehen</summary><dl>{[['Eiweiß',food.protein],['Kohlenhydrate',food.carbs],['Zucker',food.sugar],['Fett',food.fat],['Ballaststoffe',food.fiber]].map(([label,value]) => <div key={label}><dt>{label}</dt><dd>{value === null ? '—' : `${fmt(Number(value))} g`}</dd></div>)}</dl><p className="hint">CoFID-Code {food.code}. „—“ bedeutet: keine Angabe in der Quelle.</p></details>
          </li>;
        })}</ul>
        {!matches.length && (selectedView ? <div className="basic-library__empty" role="status"><p className="hint">Noch keine Lebensmittel ausgewählt.</p><button type="button" className="secondary" disabled={busy} onClick={() => changeView(false)}>Lebensmittel auswählen</button></div>
          : onlyMissing && filtered.length > 0 ? <div className="basic-library__empty" role="status"><p className="hint">Alle passenden Basislebensmittel sind bereits vorhanden.</p><button type="button" className="secondary" disabled={busy} onClick={() => setOnlyMissing(false)}>Auch vorhandene anzeigen</button></div>
          : <p className="hint" role="status">Keine Basislebensmittel gefunden. Versuche einen anderen Suchbegriff oder eine andere Kategorie.</p>)}
        <p className="hint basic-library__source">Grundlage: <a href={basicFoodSourceUrl} target="_blank" rel="noreferrer">Public Health England, CoFID 2021</a> · <a href={basicFoodLicenceUrl} target="_blank" rel="noreferrer">Open Government Licence v3.0</a>. Referenzwerte können von deinem Lebensmittel oder der Verpackung abweichen.</p>
      </div>
      <div className="basic-library__footer"><button type="button" className="secondary" disabled={busy} onClick={close}>Abbrechen</button><button type="button" className="primary" disabled={busy || !chosen.length} onClick={() => void add()}>{busy ? 'Wird hinzugefügt…' : `${chosen.length} Lebensmittel hinzufügen`}</button></div>
    </section>
  </div>;
}
