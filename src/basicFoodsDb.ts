import {announceDataChange, dbPromise, getDataRevision, type Food} from './db';
import {basicFoods, basicFoodOfferKey, createBasicFood, existingBasicFood} from './basicFoods';
import {validFood} from './nutrition';

export async function shouldOfferBasicFoods() {
  const stores = ['settings','foods','entries','weights','notes','drinks','templates','plans','shopping'];
  const tx = (await dbPromise).transaction(stores, 'readwrite');
  if (await tx.objectStore('settings').get(basicFoodOfferKey)) {await tx.done;return false;}
  const counts = await Promise.all(stores.map(store => tx.objectStore(store).count()));
  const isEmpty = counts.every(count => count === 0);
  // An existing installation is never treated as new after deleting its last food.
  if (!isEmpty) await tx.objectStore('settings').put(true, basicFoodOfferKey);
  await tx.done;return isEmpty;
}
export async function dismissBasicFoodOffer() {
  await (await dbPromise).put('settings', true, basicFoodOfferKey);
}
export async function addBasicFoods(codes: string[], revision = getDataRevision()) {
  const selected = [...new Set(codes)].map(code => basicFoods.find(food => food.code === code));
  if (!selected.length || selected.some(food => !food)) throw Error('Bitte gültige Basislebensmittel auswählen.');
  const tx = (await dbPromise).transaction(['foods','settings'], 'readwrite');
  try {
    const existing: Food[] = await tx.objectStore('foods').getAll();
    if (revision !== getDataRevision()) throw Error('Die Daten wurden inzwischen importiert. Bitte die Auswahl erneut öffnen.');
    const added: Food[] = [];
    for (const definition of selected) {
      if (!definition || existingBasicFood(definition, existing)) continue;
      const food = createBasicFood(definition);
      if (!validFood(food)) throw Error('Ungültige Produktdaten');
      await tx.objectStore('foods').add(food);existing.push(food);added.push(food);
    }
    await tx.objectStore('settings').put(true, basicFoodOfferKey);
    await tx.done;announceDataChange();
    if (typeof window !== 'undefined') window.dispatchEvent(new Event('nutrition-foods-changed'));
    return {added, skipped: selected.length - added.length};
  } catch (error) {try {tx.abort();} catch {} await tx.done.catch(() => {});throw error;}
}
