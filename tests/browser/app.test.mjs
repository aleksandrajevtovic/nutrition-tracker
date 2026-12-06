import assert from 'node:assert/strict';
import test, {before, after} from 'node:test';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright-core';
import {loadTypeScript} from '../helpers/typescript.mjs';
const {basicFoods: catalogue}=await loadTypeScript(new URL('../../src/basicFoods.ts',import.meta.url));
const catalogueSize=catalogue.length;

const origin = 'http://127.0.0.1:4179/nutrition-tracker/';
let server, browser, serverOutput = '';
before(async () => {
  server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '4179', '--strictPort'], {windowsHide:true, stdio:'pipe'});
  server.stdout.on('data', data => {serverOutput += data;});server.stderr.on('data', data => {serverOutput += data;});
  let ready = false;
  for(let i=0;i<100;i++) {
    if(server.exitCode !== null) throw Error(serverOutput);
    try {if((await fetch(origin)).ok) {ready = true;break;}} catch {}
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  assert.ok(ready, `Preview did not start: ${serverOutput}`);
  const channel = process.env.BROWSER_CHANNEL || (process.platform === 'win32' ? 'msedge' : undefined);
  browser = await chromium.launch({channel, headless:true});
});
after(async () => {await browser?.close();server?.kill();});

async function open(t, width = 360, init) {
  const context = await browser.newContext({viewport:{width,height:width < 700 ? 800 : 900},locale:'de-DE',timezoneId:'Europe/Ljubljana',reducedMotion:'reduce',serviceWorkers:'block'});
  t.after(() => context.close());
  const page = await context.newPage(), errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.clock.setFixedTime(new Date('2026-12-05T12:00:00Z'));
  if(init) await page.addInitScript(init);
  await page.goto(origin);
  t.after(async () => {assert.deepEqual(errors, []);});
  return page;
}
const tab = (page, name) => page.locator('nav').getByRole('button', {name,exact:true});
const editor = page => page.locator('.diary-entry-editor > form');
const meal = (page, name) => page.getByRole('region', {name,exact:true});
const backup = (size = 1) => {
  const foods = Array.from({length:size}, (_,i) => ({id:`food-${i}`,name:`Joghurt ${String(i).padStart(2,'0')}`,brand:'',kcal:100,protein:5,carbs:10,sugar:2,fat:2,fiber:0,portionName:'1 Portion',portionGrams:100,favorite:true,createdAt:'2026-12-05T00:00:00Z'}));
  return {version:6,exportedAt:'2026-11-20T12:00:00Z',foods,entries:[],weights:[],goals:{},dailyNotes:[],drinks:[],templates:[],plans:[],shoppingList:{items:[],updatedAt:null},completedDays:[]};
};
async function preview(page, data) {
  await tab(page,'Datensicherung').click();
  await page.locator('input[type=file]').setInputFiles({name:'test-backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
  await page.getByRole('dialog',{name:'Sicherung vor dem Import prüfen'}).waitFor();
}
async function seed(page, data = backup()) {
  await preview(page, data);
  await page.getByRole('button',{name:'Daten ersetzen und importieren',exact:true}).click();
  await page.locator('.toast').filter({hasText:'Datensicherung erfolgreich importiert.'}).waitFor();
  await page.getByRole('dialog').waitFor({state:'hidden'});
  await page.waitForFunction(() => window.history.state?.nutritionTrackerNavigation?.modal === false);
  await dismiss(page);
}
async function dismiss(page) {
  while(await page.getByRole('button',{name:'Benachrichtigung schließen'}).count()) await page.getByRole('button',{name:'Benachrichtigung schließen'}).first().click();
}
async function records(page, store) {
  return page.evaluate(async store => {
    const db = await new Promise((resolve,reject) => {const request=indexedDB.open('nutrition-tracker');request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});
    try {return await new Promise((resolve,reject)=>{const request=db.transaction(store).objectStore(store).getAll();request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});} finally {db.close();}
  },store);
}
async function back(page) {await page.evaluate(() => window.history.back());}
async function active(page, name) {await page.waitForFunction(name => [...document.querySelectorAll('nav button')].some(button => button.classList.contains('active') && (button.getAttribute('aria-label') || button.textContent).includes(name)), name);}

for(const width of [360,1440]) {
  test(`add, edit, undo and recover a diary draft (${width}px)`, async t => {
    const page = await open(t,width);await seed(page);await tab(page,'Tagebuch').click();
    await page.getByRole('button',{name:'Lebensmittel hinzufügen',exact:true}).click();
    await editor(page).getByRole('button',{name:'Nährwerte direkt eingeben',exact:true}).click();
    await editor(page).getByLabel('Bezeichnung',{exact:true}).fill('Brezel');
    await editor(page).getByLabel('Kalorien (kcal)',{exact:true}).fill('250');
    await editor(page).getByRole('button',{name:'Zu Frühstück hinzufügen',exact:true}).click();
    await page.locator('.toast').filter({hasText:'Brezel'}).waitFor();await dismiss(page);
    const saved=(await records(page,'entries'))[0], row=page.locator(`[data-entry-id="${saved.id}"]`);
    await row.getByRole('button',{name:'Brezel: Details aufklappen',exact:true}).click();
    await row.getByRole('button',{name:'Aktionen für Brezel',exact:true}).click();
    await page.getByRole('menuitem',{name:'Brezel bearbeiten',exact:true}).click();
    await editor(page).getByLabel('Kalorien (kcal)',{exact:true}).fill('300');
    await editor(page).getByRole('button',{name:'Änderungen speichern',exact:true}).click();
    await page.locator('.toast').filter({hasText:'Eintrag erfolgreich bearbeitet.'}).getByRole('button',{name:'Rückgängig',exact:true}).click();
    await page.locator('.toast').filter({hasText:'Änderung am Eintrag rückgängig gemacht.'}).waitFor();
    assert.equal((await records(page,'entries'))[0].foodSnapshot.kcal,250);
    await dismiss(page);await page.getByRole('button',{name:'Lebensmittel hinzufügen',exact:true}).click();
    await editor(page).getByRole('button',{name:'Nährwerte direkt eingeben',exact:true}).click();
    await editor(page).getByLabel('Bezeichnung',{exact:true}).fill('Ungespeicherte Banane');
    await editor(page).getByLabel('Kalorien (kcal)',{exact:true}).fill('89');
    await page.waitForFunction(() => localStorage.getItem('nutrition-tracker:unsaved-draft:v1')?.includes('Ungespeicherte Banane'));
    page.on('dialog',dialog=>dialog.accept());
    await page.reload();await page.getByRole('button',{name:'Entwurf fortsetzen',exact:true}).click();
    await editor(page).getByLabel('Bezeichnung',{exact:true}).waitFor();
    assert.equal(await editor(page).getByLabel('Bezeichnung',{exact:true}).inputValue(),'Ungespeicherte Banane');
    assert.equal(await editor(page).getByLabel('Kalorien (kcal)',{exact:true}).inputValue(),'89');
    assert.equal((await records(page,'entries')).length,1);
  });

  test(`product search, filter and scroll survive tab changes (${width}px)`, async t => {
    const page=await open(t,width);await seed(page,backup(35));await tab(page,'Produkte').click();
    await page.getByRole('button',{name:'Favoriten (35)',exact:true}).click();
    await page.getByRole('textbox',{name:'Lebensmittel suchen',exact:true}).fill('Joghurt');
    await page.evaluate(()=>window.scrollTo(0,900));
    const before=await page.evaluate(()=>window.scrollY);assert.ok(before>500);
    await tab(page,'Tagebuch').click();await tab(page,'Produkte').click();
    assert.equal(await page.getByRole('textbox',{name:'Lebensmittel suchen',exact:true}).inputValue(),'Joghurt');
    assert.equal(await page.getByRole('button',{name:'Favoriten (35)',exact:true}).getAttribute('aria-pressed'),'true');
    await page.waitForFunction(before=>Math.abs(window.scrollY-before)<3,before);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth+1),false);
  });

  test(`back and forward respect tabs, dates, modal cancellation and diary drafts (${width}px)`, async t => {
    const page=await open(t,width);await seed(page);await tab(page,'Tagebuch').click();
    await tab(page,'Produkte').click();await tab(page,'Wochenübersicht').click();
    await back(page);await active(page,'Produkte');await back(page);await active(page,'Tagebuch');
    await page.getByRole('button',{name:'Gestern',exact:true}).click();
    await page.waitForFunction(()=>document.querySelector('input[aria-label="Datum"]')?.value==='2026-12-04');
    await back(page);await page.waitForFunction(()=>document.querySelector('input[aria-label="Datum"]')?.value==='2026-12-05');
    await tab(page,'Produkte').click();await page.getByRole('button',{name:'Neu',exact:true}).click();
    const dialog=page.getByRole('dialog',{name:'Lebensmittel anlegen'});
    await dialog.getByLabel('Name',{exact:true}).fill('Nicht verlieren');
    page.once('dialog',dialog=>dialog.dismiss());await back(page);
    await page.waitForFunction(()=>window.history.state?.nutritionTrackerNavigation?.modal===true);
    assert.equal(await dialog.getByLabel('Name',{exact:true}).inputValue(),'Nicht verlieren');
    page.once('dialog',dialog=>dialog.accept());await back(page);await dialog.waitFor({state:'hidden'});await active(page,'Produkte');
    await back(page);await active(page,'Tagebuch');
    await page.evaluate(()=>window.history.forward());await active(page,'Produkte');
    assert.equal(await page.getByRole('dialog').count(),0);
    await tab(page,'Tagebuch').click();await page.getByRole('button',{name:'Lebensmittel hinzufügen',exact:true}).click();
    await editor(page).getByRole('button',{name:'Nährwerte direkt eingeben',exact:true}).click();
    await editor(page).getByLabel('Bezeichnung',{exact:true}).fill('Tagebuchentwurf');
    page.once('dialog',dialog=>dialog.dismiss());await back(page);
    await active(page,'Tagebuch');assert.equal(await editor(page).getByLabel('Bezeichnung',{exact:true}).inputValue(),'Tagebuchentwurf');
    // Wait until the cancelled history traversal has been restored before trying again.
    await page.waitForFunction(()=>window.history.state?.nutritionTrackerNavigation?.route.tab==='today');
    page.once('dialog',dialog=>dialog.accept());await back(page);await active(page,'Produkte');
  });
}

test('backup preview is read-only, supports cancellation and excludes invalid imports', async t => {
  const page=await open(t);await seed(page);await preview(page,backup(3));
  assert.equal((await records(page,'foods')).length,1);
  const dialog=page.getByRole('dialog',{name:'Sicherung vor dem Import prüfen'});
  assert.match(await dialog.textContent(),/20\.11\.2026/);
  assert.equal(await dialog.locator('dd').first().textContent(),'3');
  await dialog.getByRole('button',{name:'Abbrechen',exact:true}).click();await dialog.waitFor({state:'hidden'});
  assert.equal((await records(page,'foods')).length,1);
  await page.waitForFunction(()=>window.history.state?.nutritionTrackerNavigation?.modal===false);
  await page.locator('input[type=file]').setInputFiles({name:'broken.json',mimeType:'application/json',buffer:Buffer.from('{"version":6,"foods":[],"entries":[{}]}')});
  await page.locator('.toast').filter({hasText:'Import fehlgeschlagen:'}).waitFor();
  assert.equal(await page.getByRole('dialog').count(),0);assert.equal((await records(page,'foods')).length,1);
});

test('backup reminder can be dismissed for a week and disappears after an export', async t => {
  const page=await open(t);await seed(page);await tab(page,'Tagebuch').click();
  const reminder=page.getByRole('complementary',{name:'Datensicherung empfohlen'});await reminder.waitFor();
  await reminder.getByRole('button',{name:'Sicherungshinweis für eine Woche ausblenden',exact:true}).click();await reminder.waitFor({state:'hidden'});
  await page.reload();await page.getByRole('heading',{name:'Mein Ernährungstagebuch',exact:true}).waitFor();assert.equal(await reminder.count(),0);
  await page.evaluate(()=>localStorage.removeItem('nutrition-tracker:backup-reminder-dismissed-until'));await page.reload();await reminder.waitFor();
  await reminder.getByRole('button',{name:'Zur Datensicherung',exact:true}).click();
  const download=page.waitForEvent('download');await page.getByRole('button',{name:'JSON-Datensicherung herunterladen',exact:true}).click();await download;
  await page.locator('.toast').filter({hasText:'Datensicherung erfolgreich erstellt.'}).waitFor();
  await tab(page,'Tagebuch').click();await page.getByRole('heading',{name:'Mein Ernährungstagebuch',exact:true}).waitFor();assert.equal(await reminder.count(),0);
});

test('startup and day-load errors have working retries instead of showing an empty diary', async t => {
  const page=await open(t,360,()=>{
    const original=IDBObjectStore.prototype.getAll;let fail=true;
    IDBObjectStore.prototype.getAll=function(...args){if(this.name==='foods' && fail){fail=false;throw new DOMException('Test: Lesen fehlgeschlagen','UnknownError');}return original.apply(this,args);};
  });
  await page.getByRole('heading',{name:'Die App konnte nicht geladen werden.',exact:true}).waitFor();
  assert.equal(await page.getByText('Wird geladen…',{exact:true}).count(),0);
  await page.getByRole('button',{name:'Erneut versuchen',exact:true}).click();await page.getByRole('heading',{name:'Mein Ernährungstagebuch',exact:true}).waitFor();
  await page.evaluate(()=>{
    const original=IDBIndex.prototype.getAll;let fail=true;
    IDBIndex.prototype.getAll=function(...args){if(this.name==='by-date' && this.objectStore.name==='entries' && fail){fail=false;throw new DOMException('Test: Tagesabfrage fehlgeschlagen','UnknownError');}return original.apply(this,args);};
  });
  await page.getByRole('button',{name:'Gestern',exact:true}).click();await page.getByRole('heading',{name:'Die Tagesdaten konnten nicht geladen werden.',exact:true}).waitFor();
  assert.equal(await page.getByRole('heading',{name:'Tagesbilanz',exact:true}).count(),0);
  await page.getByRole('button',{name:'Erneut versuchen',exact:true}).click();await page.getByRole('heading',{name:'Mein Ernährungstagebuch',exact:true}).waitFor();
});

test('database opening failures can be retried without reloading the app', async t => {
  const page=await open(t,360,()=>{
    const original=IDBFactory.prototype.open;window.failDatabaseOpen=true;
    IDBFactory.prototype.open=function(...args){
      if(window.failDatabaseOpen && args[0]==='nutrition-tracker') throw new DOMException('Test: Datenbank nicht verfügbar','UnknownError');
      return original.apply(this,args);
    };
  });
  await page.getByRole('heading',{name:'Die App konnte nicht geladen werden.',exact:true}).waitFor();
  await page.evaluate(()=>{window.failDatabaseOpen=false;});
  await page.getByRole('button',{name:'Erneut versuchen',exact:true}).click();
  await page.getByRole('heading',{name:'Mein Ernährungstagebuch',exact:true}).waitFor();
});

test('back closes a nested ingredient dialog without losing its recipe', async t => {
  const page=await open(t);await seed(page);await tab(page,'Produkte').click();
  await page.getByRole('button',{name:'Neues Rezept',exact:true}).click();
  const recipe=page.getByRole('dialog',{name:'Rezept anlegen'});
  await recipe.getByLabel('Rezeptname',{exact:true}).fill('Mein Frühstück');
  await recipe.locator('.food-picker__trigger').click();
  await recipe.getByRole('button',{name:/Lebensmittel anlegen/}).click();
  const ingredient=page.getByRole('dialog',{name:'Lebensmittel anlegen'});await ingredient.waitFor();
  await back(page);await ingredient.waitFor({state:'hidden'});
  assert.equal(await recipe.getByLabel('Rezeptname',{exact:true}).inputValue(),'Mein Frühstück');
  await page.waitForFunction(()=>window.history.state?.nutritionTrackerNavigation?.modal===true);
  page.once('dialog',dialog=>dialog.dismiss());await back(page);
  await page.waitForFunction(()=>window.history.state?.nutritionTrackerNavigation?.modal===true);
  assert.equal(await recipe.getByLabel('Rezeptname',{exact:true}).inputValue(),'Mein Frühstück');
  page.once('dialog',dialog=>dialog.accept());await back(page);await recipe.waitFor({state:'hidden'});
  await active(page,'Produkte');
});

test('navigation survives reload and collapsed meals survive all app areas', async t => {
  const page=await open(t);await seed(page);await tab(page,'Tagebuch').click();
  await page.getByRole('button',{name:'Lebensmittel hinzufügen',exact:true}).click();
  await editor(page).locator('.food-picker__trigger').click();await editor(page).getByRole('option',{name:'Joghurt 00',exact:true}).click();
  await editor(page).getByRole('button',{name:'Zu Frühstück hinzufügen',exact:true}).click();
  await meal(page,'Frühstück').getByRole('button',{name:'Frühstück einklappen',exact:true}).click();
  await dismiss(page);
  for(const name of ['Produkte','Wochenübersicht','Planen','Datensicherung']) {
    await tab(page,name).click();await tab(page,'Tagebuch').click();
    await meal(page,'Frühstück').getByRole('button',{name:'Frühstück aufklappen',exact:true}).waitFor();
  }
  await tab(page,'Produkte').click();await tab(page,'Wochenübersicht').click();await page.reload();await active(page,'Wochenübersicht');
  await back(page);await active(page,'Produkte');
  await page.evaluate(()=>window.history.forward());await active(page,'Wochenübersicht');
});

test('backup preview and reminder fit narrow phones and tablets', async t => {
  for(const width of [320,768]) {
    const page=await open(t,width);await preview(page,backup());
    const dialog=page.getByRole('dialog',{name:'Sicherung vor dem Import prüfen'});
    assert.equal(await dialog.locator('.modal').evaluate(element=>element.scrollWidth>element.clientWidth+1),false);
    await dialog.getByRole('button',{name:'Daten ersetzen und importieren',exact:true}).click();
    await page.locator('.toast').filter({hasText:'Datensicherung erfolgreich importiert.'}).waitFor();
    await page.waitForFunction(()=>window.history.state?.nutritionTrackerNavigation?.modal===false);
    await dismiss(page);await tab(page,'Tagebuch').click();
    const reminder=page.getByRole('complementary',{name:'Datensicherung empfohlen'});await reminder.waitFor();
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth+1),false);
    const button=await reminder.getByRole('button',{name:'Zur Datensicherung',exact:true}).boundingBox();assert.ok(button.height>=44);
  }
});

test('opening a search result on another date retains its editor and selected meal while loading', async t => {
  const page=await open(t),data=backup(),food=data.foods[0];
  data.entries=[{id:'yesterday-dinner',foodId:food.id,foodSnapshot:food,date:'2026-12-04',meal:'Abendessen',amount:150,unit:'g',grams:150,note:'Abends gegessen',createdAt:'2026-12-04T18:00:00Z'}];
  await seed(page,data);await tab(page,'Tagebuch').click();
  await page.getByRole('button',{name:'Tagebuchsuche',exact:true}).click();
  await page.locator('.diary-search__result').getByRole('button',{name:/Joghurt 00 am/}).click();
  await editor(page).getByRole('heading',{name:'Eintrag bearbeiten',exact:true}).waitFor();
  assert.equal(await page.getByLabel('Datum',{exact:true}).inputValue(),'2026-12-04');
  assert.equal(await editor(page).getByLabel('Mahlzeit',{exact:true}).inputValue(),'Abendessen');
  assert.equal(await editor(page).getByLabel('Menge',{exact:true}).inputValue(),'150');
  assert.equal(await editor(page).getByLabel('Notiz zum Eintrag (optional)',{exact:true}).inputValue(),'Abends gegessen');
  assert.equal(await page.getByRole('button',{name:/^Abendessen: /}).getAttribute('aria-pressed'),'true');
});

const basicLibrary=page=>page.getByRole('dialog',{name:'Basislebensmittel hinzufügen',exact:true});
async function openBasics(page){await tab(page,'Produkte').click();await page.getByRole('button',{name:'Basislebensmittel hinzufügen',exact:true}).click();await basicLibrary(page).waitFor();}

test('fresh users can review a preselected catalogue, search and add only their selection offline',async t=>{
  const page=await open(t);await page.getByRole('heading',{name:'Mit Basislebensmitteln starten',exact:true}).waitFor();
  assert.equal((await records(page,'foods')).length,0);
  await page.context().setOffline(true);
  await page.getByRole('button',{name:'Auswahl prüfen und übernehmen',exact:true}).click();const library=basicLibrary(page);
  assert.equal(await library.locator('.basic-library__list input[type=checkbox]').count(),catalogueSize);assert.equal(await library.locator('.basic-library__list input[type=checkbox]:checked').count(),catalogueSize);
  await library.getByRole('button',{name:'Auswahl leeren',exact:true}).click();
  await library.getByLabel('Basislebensmittel nach Kategorie filtern',{exact:true}).selectOption('Eier');
  assert.equal(await library.locator('.basic-library__list input[type=checkbox]').count(),2);await library.getByRole('checkbox',{name:'Ei, gekocht',exact:true}).check();
  await library.getByLabel('Basislebensmittel suchen',{exact:true}).fill('nichtvorhanden');
  await library.getByText('Keine Basislebensmittel gefunden.',{exact:false}).waitFor();
  await library.getByRole('button',{name:'1 Lebensmittel hinzufügen',exact:true}).click();await library.waitFor({state:'hidden'});
  await page.locator('.toast').filter({hasText:'1 Basislebensmittel hinzugefügt.'}).waitFor();
  const foods=await records(page,'foods');assert.equal(foods.length,1);assert.equal(foods[0].name,'Ei, gekocht');assert.equal(foods[0].basicFood.code,'12-940');
});

test('skipping the welcome persists without creating foods and the manual catalogue stays available',async t=>{
  const page=await open(t);await page.getByRole('button',{name:'Überspringen',exact:true}).click();
  await page.getByRole('heading',{name:'Mit Basislebensmitteln starten',exact:true}).waitFor({state:'hidden'});
  await page.reload();await page.getByRole('heading',{name:'Mein Ernährungstagebuch',exact:true}).waitFor();
  assert.equal(await page.getByRole('heading',{name:'Mit Basislebensmitteln starten',exact:true}).count(),0);assert.equal((await records(page,'foods')).length,0);
  await openBasics(page);assert.equal(await basicLibrary(page).locator('input[type=checkbox]:checked').count(),0);
});

test('manual foods are recognised by aliases and never overwritten by the starter selection',async t=>{
  const page=await open(t),data=backup();data.foods[0]={...data.foods[0],name:'Gekochtes Ei',kcal:155};
  await seed(page,data);await openBasics(page);const library=basicLibrary(page);
  assert.equal(await library.getByRole('checkbox',{name:'Ei, gekocht',exact:true}).isDisabled(),true);
  await library.getByRole('button',{name:'Alle auswählen',exact:true}).click();
  await library.getByRole('button',{name:`${catalogueSize-1} Lebensmittel hinzufügen`,exact:true}).click();await library.waitFor({state:'hidden'});
  await page.locator('.toast').filter({hasText:`${catalogueSize-1} Basislebensmittel hinzugefügt.`}).waitFor();
  const foods=await records(page,'foods');assert.equal(foods.length,catalogueSize);assert.equal(foods.find(food=>food.id==='food-0').kcal,155);
  await page.getByRole('button',{name:'Basislebensmittel hinzufügen',exact:true}).click();assert.equal(await basicLibrary(page).locator('.basic-library__list input[type=checkbox]').count(),catalogueSize);
  assert.equal(await basicLibrary(page).locator('.basic-library__list input[type=checkbox]:not(:disabled)').count(),0);
  assert.equal(await basicLibrary(page).getByRole('button',{name:'0 Lebensmittel hinzufügen',exact:true}).isDisabled(),true);
});

test('imported basics work in diary units, remain editable and deleted products do not reappear',async t=>{
  const page=await open(t);await openBasics(page);let library=basicLibrary(page);
  await library.getByRole('checkbox',{name:'Ei, gekocht',exact:true}).check();await library.getByRole('button',{name:'1 Lebensmittel hinzufügen',exact:true}).click();await library.waitFor({state:'hidden'});
  await page.locator('.toast').filter({hasText:'1 Basislebensmittel hinzugefügt.'}).waitFor();await dismiss(page);
  await page.getByRole('button',{name:'Ei, gekocht als Favorit markieren',exact:true}).click();
  await tab(page,'Tagebuch').click();await page.getByRole('button',{name:'Lebensmittel hinzufügen',exact:true}).click();
  await editor(page).locator('.food-picker__trigger').click();await editor(page).getByRole('option',{name:'Ei, gekocht',exact:true}).click();
  await editor(page).getByLabel('Einheit',{exact:true}).selectOption('piece');await editor(page).getByLabel('Menge',{exact:true}).fill('2');
  await editor(page).getByRole('button',{name:'Zu Frühstück hinzufügen',exact:true}).click();await page.locator('[data-entry-id]').waitFor();
  let entries=await records(page,'entries');assert.equal(entries[0].grams,110);assert.equal(entries[0].foodSnapshot.kcal,143);
  await tab(page,'Produkte').click();await page.getByRole('button',{name:'Ei, gekocht bearbeiten',exact:true}).click();
  const dialog=page.getByRole('dialog',{name:'Lebensmittel bearbeiten',exact:true});await dialog.getByLabel('Kalorien / 100 g',{exact:true}).fill('200');
  await dialog.getByRole('button',{name:'Produkt speichern',exact:true}).click();await dialog.waitFor({state:'hidden'});
  entries=await records(page,'entries');assert.equal(entries[0].foodSnapshot.kcal,143);assert.equal((await records(page,'foods'))[0].kcal,200);
  await dismiss(page);page.once('dialog',dialog=>dialog.accept());await page.getByRole('button',{name:'Ei, gekocht löschen',exact:true}).click();
  await page.locator('.toast').filter({hasText:'Lebensmittel erfolgreich gelöscht.'}).waitFor();await page.reload();
  await page.getByRole('heading',{name:'Lebensmittel',exact:true}).waitFor();assert.equal((await records(page,'foods')).length,0);assert.equal((await records(page,'entries')).length,1);
  await tab(page,'Tagebuch').click();await page.getByRole('heading',{name:'Mein Ernährungstagebuch',exact:true}).waitFor();assert.equal(await page.getByRole('heading',{name:'Mit Basislebensmitteln starten',exact:true}).count(),0);
  await openBasics(page);library=basicLibrary(page);assert.equal(await library.getByRole('checkbox',{name:'Ei, gekocht',exact:true}).isEnabled(),true);
});

test('catalogue selections are protected on back and recovered after reload',async t=>{
  const page=await open(t);await openBasics(page);let library=basicLibrary(page);
  await library.getByRole('checkbox',{name:'Ei, roh',exact:true}).check();page.once('dialog',dialog=>dialog.dismiss());await back(page);
  await page.waitForFunction(()=>window.history.state?.nutritionTrackerNavigation?.modal===true);assert.equal(await library.getByRole('checkbox',{name:'Ei, roh',exact:true}).isChecked(),true);
  await library.getByLabel('Basislebensmittel suchen',{exact:true}).fill('Kartoffeln');
  await library.getByRole('checkbox',{name:'Nur noch nicht vorhandene',exact:true}).check();
  await library.getByRole('button',{name:'Ausgewählt (1)',exact:true}).click();
  await page.waitForFunction(()=>localStorage.getItem('nutrition-tracker:unsaved-draft:v1')?.includes('BasicFoodLibrary:selected'));
  page.on('dialog',dialog=>dialog.accept());await page.reload();await page.getByRole('button',{name:'Entwurf fortsetzen',exact:true}).click();
  library=basicLibrary(page);await library.waitFor();assert.equal(await library.getByRole('button',{name:'Ausgewählt (1)',exact:true}).getAttribute('aria-pressed'),'true');
  assert.equal(await library.getByRole('checkbox',{name:'Ei, roh',exact:true}).isChecked(),true);
  await library.getByRole('button',{name:'Alle Lebensmittel',exact:true}).click();assert.equal(await library.getByLabel('Basislebensmittel suchen',{exact:true}).inputValue(),'Kartoffeln');
  assert.equal(await library.getByRole('checkbox',{name:'Nur noch nicht vorhandene',exact:true}).isChecked(),true);
  await library.getByRole('button',{name:'1 Lebensmittel hinzufügen',exact:true}).click();await library.waitFor({state:'hidden'});
  const foods=await records(page,'foods');assert.equal(foods.length,1);assert.equal(foods[0].name,'Ei, roh');
});

test('the catalogue fits phones, tablets and desktop with reachable sticky actions',async t=>{
  for(const width of [320,360,768,1440]) {
    const page=await open(t,width);await page.getByRole('button',{name:'Auswahl prüfen und übernehmen',exact:true}).click();const library=basicLibrary(page);await library.waitFor();
    await library.locator('.basic-library__body').evaluate(element=>{element.scrollTop=element.scrollHeight;});
    const save=await library.getByRole('button',{name:`${catalogueSize} Lebensmittel hinzufügen`,exact:true}).boundingBox();
    assert.ok(save && save.y>=0 && save.y+save.height<=(width<700?800:900));assert.ok(save.height>=44);
    assert.equal(await library.locator('.basic-library__body').evaluate(element=>element.scrollWidth>element.clientWidth+1),false);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth+1),false);
  }
});

test('additional foods can be found by rice name and category, then logged with their portion sizes',async t=>{
  const page=await open(t);await openBasics(page);const library=basicLibrary(page);
  await library.getByLabel('Basislebensmittel suchen',{exact:true}).fill('Jasmin');
  assert.equal(await library.locator('.basic-library__list input[type=checkbox]').count(),1);
  await library.getByRole('checkbox',{name:'Jasminreis (Thai-Duftreis), trocken',exact:true}).check();
  await library.getByLabel('Basislebensmittel suchen',{exact:true}).fill('');
  await library.getByLabel('Basislebensmittel nach Kategorie filtern',{exact:true}).selectOption('Fisch');
  assert.equal(await library.locator('.basic-library__list input[type=checkbox]').count(),5);
  await library.getByRole('checkbox',{name:'Kabeljau, roh, ohne Haut',exact:true}).check();
  await library.getByRole('button',{name:'2 Lebensmittel hinzufügen',exact:true}).click();await library.waitFor({state:'hidden'});
  await page.locator('.toast').filter({hasText:'2 Basislebensmittel hinzugefügt.'}).waitFor();
  const foods=await records(page,'foods');assert.equal(foods.length,2);
  const rice=foods.find(food=>food.basicFood.code==='11-874');assert.equal(rice.kcal,352);assert.equal(rice.portions.find(portion=>portion.name==='Klein').grams,50);
  await dismiss(page);await tab(page,'Tagebuch').click();await page.getByRole('button',{name:'Lebensmittel hinzufügen',exact:true}).click();
  await editor(page).locator('.food-picker__trigger').click();await editor(page).getByRole('option',{name:'Jasminreis (Thai-Duftreis), trocken',exact:true}).click();
  await editor(page).getByLabel('Portionsgröße',{exact:true}).selectOption('Klein');await editor(page).getByLabel('Menge',{exact:true}).fill('2');
  await editor(page).getByRole('button',{name:'Zu Frühstück hinzufügen',exact:true}).click();await page.locator('[data-entry-id]').waitFor();
  const entry=(await records(page,'entries'))[0];assert.equal(entry.grams,100);assert.equal(entry.foodSnapshot.portionName,'Klein');assert.equal(entry.foodSnapshot.kcal,352);
  assert.equal((await records(page,'foods')).find(food=>food.id===rice.id).portionGrams,75);
});

for(const width of [320,1440]) test(`missing-only filter combines search and category without losing selections (${width}px)`,async t=>{
  const page=await open(t,width),data=backup();
  data.foods=[{...data.foods[0],name:'Gekochtes Ei'}, {...data.foods[0],id:'renamed-raw-egg',name:'Mein eigenes Ei',basicFood:{dataset:'cofid-2021',code:'12-937'}}];
  await seed(page,data);await openBasics(page);const library=basicLibrary(page),choices=library.locator('.basic-library__list input[type=checkbox]');
  const filter=library.getByRole('checkbox',{name:'Nur noch nicht vorhandene',exact:true});assert.equal(await filter.isChecked(),false);
  await library.getByRole('checkbox',{name:'Jasminreis (Thai-Duftreis), trocken',exact:true}).check();await filter.check();
  assert.equal(await choices.count(),catalogueSize-2);assert.equal(await library.getByRole('checkbox',{name:'Ei, gekocht',exact:true}).count(),0);assert.equal(await library.getByRole('checkbox',{name:'Ei, roh',exact:true}).count(),0);
  await library.getByLabel('Basislebensmittel nach Kategorie filtern',{exact:true}).selectOption('Eier');
  assert.equal(await choices.count(),0);await library.getByText('Alle passenden Basislebensmittel sind bereits vorhanden.',{exact:true}).waitFor();
  await library.getByRole('button',{name:'Auch vorhandene anzeigen',exact:true}).click();assert.equal(await filter.isChecked(),false);
  assert.equal(await choices.count(),2);assert.equal(await library.getByRole('checkbox',{name:'Ei, gekocht',exact:true}).isDisabled(),true);
  await library.getByRole('button',{name:'1 Lebensmittel hinzufügen',exact:true}).waitFor();
  await filter.check();await library.getByLabel('Basislebensmittel nach Kategorie filtern',{exact:true}).selectOption('Fisch');
  await library.getByRole('button',{name:'Treffer auswählen',exact:true}).click();await library.getByRole('button',{name:'6 Lebensmittel hinzufügen',exact:true}).waitFor();
  await library.getByLabel('Basislebensmittel suchen',{exact:true}).fill('Kabeljau');assert.equal(await choices.count(),2);
  await filter.uncheck();await library.getByRole('button',{name:'6 Lebensmittel hinzufügen',exact:true}).waitFor();
  await filter.check();await library.getByLabel('Basislebensmittel suchen',{exact:true}).fill('nichtvorhanden');
  await library.getByText('Keine Basislebensmittel gefunden.',{exact:false}).waitFor();assert.equal(await library.getByRole('button',{name:'Auch vorhandene anzeigen',exact:true}).count(),0);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth+1),false);
  await library.getByRole('button',{name:'6 Lebensmittel hinzufügen',exact:true}).click();await library.waitFor({state:'hidden'});
  await page.locator('.toast').filter({hasText:'6 Basislebensmittel hinzugefügt.'}).waitFor();const saved=await records(page,'foods');assert.equal(saved.length,8);
  assert.deepEqual(saved.find(food=>food.id==='renamed-raw-egg'),data.foods[1]);
});

for(const width of [320,1440]) test(`selected view reviews all choices across filters and supports removing a food (${width}px)`,async t=>{
  const page=await open(t,width),data=backup();await seed(page,data);await openBasics(page);const library=basicLibrary(page),choices=library.locator('.basic-library__list input[type=checkbox]');
  await library.getByRole('checkbox',{name:'Ei, roh',exact:true}).check();
  await library.getByLabel('Basislebensmittel suchen',{exact:true}).fill('Jasmin');await library.getByRole('checkbox',{name:'Jasminreis (Thai-Duftreis), trocken',exact:true}).check();
  await library.getByLabel('Basislebensmittel suchen',{exact:true}).fill('');await library.getByLabel('Basislebensmittel nach Kategorie filtern',{exact:true}).selectOption('Fisch');
  await library.getByRole('checkbox',{name:'Kabeljau, roh, ohne Haut',exact:true}).check();await library.getByRole('checkbox',{name:'Nur noch nicht vorhandene',exact:true}).check();
  await library.getByLabel('Basislebensmittel suchen',{exact:true}).fill('Kabeljau');
  await library.locator('.basic-library__body').evaluate(element=>{element.scrollTop=element.scrollHeight;});
  await library.getByRole('button',{name:'Ausgewählt (3)',exact:true}).click();
  assert.equal(await library.locator('.basic-library__body').evaluate(element=>element.scrollTop),0);
  assert.equal(await choices.count(),3);assert.equal(await library.locator('.basic-library__list input:checked').count(),3);
  assert.equal(await library.getByLabel('Basislebensmittel suchen',{exact:true}).isVisible(),false);assert.equal(await library.getByRole('button',{name:'Treffer auswählen',exact:true}).count(),0);
  await library.getByRole('checkbox',{name:'Jasminreis (Thai-Duftreis), trocken',exact:true}).click();await library.getByRole('button',{name:'Ausgewählt (2)',exact:true}).waitFor();
  assert.equal(await choices.count(),2);assert.equal(await library.getByRole('checkbox',{name:'Ei, roh',exact:true}).isChecked(),true);
  await library.getByRole('button',{name:'Alle Lebensmittel',exact:true}).click();
  assert.equal(await library.getByLabel('Basislebensmittel suchen',{exact:true}).inputValue(),'Kabeljau');assert.equal(await library.getByLabel('Basislebensmittel nach Kategorie filtern',{exact:true}).inputValue(),'Fisch');
  assert.equal(await library.getByRole('checkbox',{name:'Nur noch nicht vorhandene',exact:true}).isChecked(),true);assert.equal(await choices.count(),2);
  await library.getByRole('button',{name:'Ausgewählt (2)',exact:true}).click();
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth+1),false);
  const action=await library.getByRole('button',{name:'2 Lebensmittel hinzufügen',exact:true}).boundingBox();assert.ok(action && action.y+action.height<=(width<700?800:900));
  await library.getByRole('button',{name:'2 Lebensmittel hinzufügen',exact:true}).click();await library.waitFor({state:'hidden'});
  await page.locator('.toast').filter({hasText:'2 Basislebensmittel hinzugefügt.'}).waitFor();const saved=await records(page,'foods');assert.equal(saved.length,3);
  assert.deepEqual(saved.filter(food=>food.basicFood).map(food=>food.basicFood.code).sort(),['12-937','16-372']);
});

test('empty selection provides a return path and removing the last choice preserves keyboard focus',async t=>{
  const page=await open(t);await openBasics(page);const library=basicLibrary(page);
  await library.getByLabel('Basislebensmittel suchen',{exact:true}).fill('Jasmin');await library.getByRole('button',{name:'Ausgewählt (0)',exact:true}).click();
  await library.getByText('Noch keine Lebensmittel ausgewählt.',{exact:true}).waitFor();assert.equal(await library.getByRole('button',{name:'0 Lebensmittel hinzufügen',exact:true}).isDisabled(),true);
  await library.getByRole('button',{name:'Lebensmittel auswählen',exact:true}).click();assert.equal(await library.getByLabel('Basislebensmittel suchen',{exact:true}).inputValue(),'Jasmin');
  await library.getByRole('checkbox',{name:'Jasminreis (Thai-Duftreis), trocken',exact:true}).check();await library.getByRole('button',{name:'Ausgewählt (1)',exact:true}).click();
  await library.getByRole('checkbox',{name:'Jasminreis (Thai-Duftreis), trocken',exact:true}).focus();await page.keyboard.press('Space');
  await page.waitForFunction(()=>document.activeElement?.textContent==='Ausgewählt (0)');await library.getByText('Noch keine Lebensmittel ausgewählt.',{exact:true}).waitFor();
  await library.getByRole('button',{name:'Lebensmittel auswählen',exact:true}).click();await library.getByRole('checkbox',{name:'Jasminreis (Thai-Duftreis), trocken',exact:true}).check();
  await library.getByRole('button',{name:'Ausgewählt (1)',exact:true}).click();await library.getByRole('button',{name:'Auswahl leeren',exact:true}).click();
  await library.getByText('Noch keine Lebensmittel ausgewählt.',{exact:true}).waitFor();assert.equal((await records(page,'foods')).length,0);
});
