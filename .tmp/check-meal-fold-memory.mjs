import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright-core';
const origin='http://127.0.0.1:4166/nutrition-tracker/';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4166','--strictPort'],{windowsHide:true,stdio:'pipe'});
let browser;
try {
  for(let i=0;i<100;i++){try{if((await fetch(origin)).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
  browser=await chromium.launch({channel:'msedge',headless:true});
  for(const viewport of [{width:320,height:740},{width:360,height:800},{width:768,height:1024},{width:1440,height:900}]){
    const context=await browser.newContext({viewport,locale:'de-DE',timezoneId:'Europe/Ljubljana',reducedMotion:'reduce',serviceWorkers:'block'});
    const page=await context.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('dialog',dialog=>dialog.accept());
    await page.clock.setFixedTime(new Date('2026-12-05T12:00:00Z'));
    const food={id:'food',name:'Joghurt',brand:'',kcal:100,protein:5,carbs:10,sugar:2,fat:2,fiber:0,portionName:'1 Portion',portionGrams:100,createdAt:'2026-12-05T00:00:00Z'};
    const entries=['2026-12-04','2026-12-05'].flatMap(date=>['Frühstück','Mittagessen'].map((meal,i)=>({id:`${date}-${i}`,foodId:food.id,foodSnapshot:food,date,meal,amount:100,unit:'g',grams:100,createdAt:food.createdAt})));
    const backup={version:6,exportedAt:food.createdAt,foods:[food],entries,weights:[],goals:{},dailyNotes:[],drinks:[],templates:[],plans:[],shoppingList:{items:[],updatedAt:null},completedDays:[]};
    const tab=name=>page.locator('nav').getByRole('button',{name,exact:true});
    const meal=name=>page.getByRole('region',{name,exact:true});
    const toggle=async(name,collapsed)=>meal(name).getByRole('button',{name:`${name} ${collapsed?'einklappen':'aufklappen'}`,exact:true}).click();
    const check=async(name,collapsed)=>{await meal(name).getByRole('button',{name:`${name} ${collapsed?'aufklappen':'einklappen'}`,exact:true}).waitFor();await meal(name).locator('.meal__content').waitFor({state:collapsed?'hidden':'visible'});};
    await page.goto(origin);
    await tab('Datensicherung').click();
    await page.locator('input[type=file]').setInputFiles({name:'folds.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))});
    await page.locator('.toast').filter({hasText:'Datensicherung erfolgreich importiert.'}).waitFor();
    while(await page.getByRole('button',{name:'Benachrichtigung schließen'}).count())await page.getByRole('button',{name:'Benachrichtigung schließen'}).first().click();
    await tab('Tagebuch').click();
    for(const compact of [false,true]){
      const view=page.getByRole('button',{name:'Kompakt',exact:true});
      if((await view.getAttribute('aria-pressed')==='true')!==compact)await view.click();
      await check('Frühstück',false);await toggle('Frühstück',true);
      for(const destination of ['Produkte','Wochenübersicht','Planen','Datensicherung']){
        await tab(destination).click();await tab('Tagebuch').click();
        await check('Frühstück',true);await check('Mittagessen',false);
      }
      await toggle('Mittagessen',true);await tab('Produkte').click();await tab('Tagebuch').click();
      await check('Frühstück',true);await check('Mittagessen',true);
      await toggle('Frühstück',false);await tab('Produkte').click();await tab('Tagebuch').click();
      await check('Frühstück',false);await check('Mittagessen',true);
      await page.getByRole('button',{name:'Gestern',exact:true}).click();
      await page.locator('[data-entry-id="2026-12-04-0"]').waitFor({state:'attached'});
      await check('Frühstück',false);await check('Mittagessen',false);
      await toggle('Frühstück',true);await tab('Produkte').click();await tab('Tagebuch').click();await check('Frühstück',true);
      await page.getByRole('button',{name:'Heute',exact:true}).click();
      await page.locator('[data-entry-id="2026-12-05-0"]').waitFor({state:'attached'});
      await check('Frühstück',false);await check('Mittagessen',false);
    }
    await toggle('Frühstück',true);await tab('Produkte').click();await tab('Tagebuch').click();
    await meal('Frühstück').getByRole('button',{name:'Lebensmittel zu Frühstück hinzufügen',exact:true}).click();
    const form=page.locator('.diary-entry-editor > form');
    await form.locator('.food-picker__trigger').click();await form.getByRole('option',{name:'Joghurt',exact:true}).click();
    await form.getByRole('button',{name:'Zu Frühstück hinzufügen',exact:true}).click();
    await check('Frühstück',false);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth+1),false);
    assert.deepEqual(errors,[]);
    console.log(`PASS ${viewport.width}: independent collapsed meals survive all tabs in both views; every date change resets; saved entry expands meal; no errors or overflow`);
    await context.close();
  }
}finally{await browser?.close();server.kill();}
