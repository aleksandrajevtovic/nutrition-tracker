import assert from 'node:assert/strict';
import test, {before, after} from 'node:test';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright-core';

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
