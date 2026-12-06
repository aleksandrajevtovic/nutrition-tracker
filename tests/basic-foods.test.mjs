import 'fake-indexeddb/auto';
import assert from 'node:assert/strict';
import test, {beforeEach} from 'node:test';
import {loadTypeScript} from './helpers/typescript.mjs';
const db=await loadTypeScript(new URL('../src/db.ts',import.meta.url));
const {basicFoods,createBasicFood,existingBasicFood,basicFoodOfferKey}=await loadTypeScript(new URL('../src/basicFoods.ts',import.meta.url));
const {addBasicFoods,shouldOfferBasicFoods,dismissBasicFoodOffer}=await loadTypeScript(new URL('../src/basicFoodsDb.ts',import.meta.url));
const {validFood}=await loadTypeScript(new URL('../src/nutrition.ts',import.meta.url));
const egg=basicFoods.find(food=>food.name==='Ei, gekocht');
beforeEach(async()=>{const connection=await db.dbPromise;for(const store of connection.objectStoreNames)await connection.clear(store);});

test('the offline catalogue has unique, valid sourced foods and keeps missing fibre unknown',()=>{
  assert.equal(basicFoods.length,85);assert.equal(new Set(basicFoods.map(food=>food.code)).size,basicFoods.length);
  assert.equal(new Set(basicFoods.map(food=>food.name)).size,basicFoods.length);
  for(const definition of basicFoods){const food=createBasicFood(definition);assert.equal(validFood(food),true,definition.name);assert.equal(food.basicFood.code,definition.code);assert.ok(definition.sourceName);assert.equal(food.barcode,undefined);}
  assert.equal(egg.kcal,143);assert.equal(egg.pieceGrams,55);
  assert.equal(basicFoods.find(food=>food.name==='Nudeln, trocken').fiber,null);
  assert.ok(basicFoods.find(food=>food.name.startsWith('Basmatireis')&&food.name.includes('trocken')).kcal > basicFoods.find(food=>food.name.startsWith('Basmatireis')&&food.name.includes('gekocht')).kcal);
});
test('a fresh installation offers a choice without seeding any foods; skipping persists',async()=>{
  assert.equal(await shouldOfferBasicFoods(),true);assert.deepEqual(await db.listFoods(),[]);
  await dismissBasicFoodOffer();assert.equal(await shouldOfferBasicFoods(),false);
  assert.deepEqual(await db.listFoods(),[]);
});
test('existing data suppress the welcome permanently, including after removing the last food',async()=>{
  const manual={...createBasicFood(egg),id:'manual',basicFood:undefined,name:'Eigenes Produkt'};
  await db.saveFood(manual);assert.equal(await shouldOfferBasicFoods(),false);
  await db.removeFood(manual.id);assert.equal(await shouldOfferBasicFoods(),false);
});
test('bulk addition never overwrites manual aliases, renamed basics or their corrected nutrients',async()=>{
  const manual={...createBasicFood(egg),id:'manual',basicFood:undefined,name:'Gekochtes Ei',kcal:155};await db.saveFood(manual);
  assert.equal(existingBasicFood(egg,[manual]).id,'manual');
  const result=await addBasicFoods([egg.code,egg.code]);assert.equal(result.added.length,0);assert.equal(result.skipped,1);
  assert.deepEqual((await db.listFoods())[0],manual);
  await db.removeFood(manual.id);await addBasicFoods([egg.code]);
  const corrected={...createBasicFood(egg),name:'Mein Frühstücksei',kcal:151};await db.saveFood(corrected);
  assert.equal((await addBasicFoods([egg.code])).added.length,0);
  assert.deepEqual((await db.listFoods())[0],corrected);
});
test('concurrent additions do not duplicate products and deletion never triggers automatic reseeding',async()=>{
  const codes=basicFoods.map(food=>food.code);
  const results=await Promise.all([addBasicFoods(codes),addBasicFoods(codes)]);
  assert.equal(results.reduce((sum,result)=>sum+result.added.length,0),basicFoods.length);assert.equal((await db.listFoods()).length,basicFoods.length);
  await db.removeFood(createBasicFood(egg).id);assert.equal(await shouldOfferBasicFoods(),false);
  assert.equal((await db.listFoods()).length,basicFoods.length-1);
  // Only an explicit later selection can add a deleted basic again.
  assert.equal((await addBasicFoods([egg.code])).added.length,1);
});
test('invalid selections and a partial write failure leave the database and offer status unchanged',async()=>{
  await assert.rejects(addBasicFoods([]));await assert.rejects(addBasicFoods([egg.code,'unknown']));
  const original=IDBObjectStore.prototype.add;let calls=0;
  IDBObjectStore.prototype.add=function(...args){if(this.name==='foods' && ++calls===2)throw new DOMException('Test quota failure','QuotaExceededError');return original.apply(this,args);};
  try {await assert.rejects(addBasicFoods(basicFoods.slice(0,3).map(food=>food.code)));}finally{IDBObjectStore.prototype.add=original;}
  assert.equal((await db.listFoods()).length,0);assert.equal(await(await db.dbPromise).get('settings',basicFoodOfferKey),undefined);
  assert.equal(await shouldOfferBasicFoods(),true);
});
test('source metadata round trips through backups without recalculating historical entries',async()=>{
  await addBasicFoods([egg.code]);const food=(await db.listFoods())[0];
  const entry={id:'breakfast',foodId:food.id,foodSnapshot:structuredClone(food),date:'2026-12-06',meal:'Frühstück',amount:1,unit:'piece',grams:55,createdAt:food.createdAt};
  await db.saveEntry(entry);await db.saveFood({...food,kcal:200});
  const backup=await db.getBackup();await db.restoreBackup(backup);
  assert.equal((await db.listFoods())[0].kcal,200);assert.equal((await db.listEntries(entry.date))[0].foodSnapshot.kcal,143);
  assert.deepEqual((await db.listEntries(entry.date))[0].foodSnapshot.basicFood,food.basicFood);
  assert.equal(JSON.stringify(backup).includes(basicFoodOfferKey),false);
});
test('an outdated selection cannot add products after a data import',async()=>{
  const revision=db.getDataRevision();await db.restoreBackup(await db.getBackup());
  await assert.rejects(addBasicFoods([egg.code],revision),/inzwischen importiert/);
  assert.deepEqual(await db.listFoods(),[]);
});

test('the expanded catalogue preserves previously imported basics and adds only new selections',async()=>{
  await addBasicFoods(basicFoods.slice(0,38).map(food=>food.code));
  const saved=(await db.listFoods()).find(food=>food.basicFood.code===egg.code);
  const edited={...saved,name:'Mein eigenes Ei',kcal:155,favorite:true};await db.saveFood(edited);
  const result=await addBasicFoods(basicFoods.map(food=>food.code));
  assert.equal(result.added.length,47);assert.equal(result.skipped,38);
  assert.deepEqual((await db.listFoods()).find(food=>food.id===edited.id),edited);
});

test('jasmine rice has its own source record and portion sizes; preparation variants remain distinct',()=>{
  const jasmine=basicFoods.find(food=>food.code==='11-874');
  assert.equal(jasmine.sourceName,'Rice, Thai fragrant, raw');assert.match(jasmine.name,/Jasminreis.*trocken/);
  assert.equal(jasmine.kcal,352);assert.equal(jasmine.protein,6.4);assert.equal(jasmine.carbs,84.5);
  assert.equal(jasmine.portionGrams,75);assert.deepEqual(jasmine.portions,[{name:'Klein',grams:50},{name:'Groß',grams:100}]);
  assert.equal(basicFoods.filter(food=>food.name.includes('Jasminreis')).length,1);
  assert.ok(basicFoods.some(food=>food.name==='Tofu, gedämpft'));
  assert.equal(basicFoods.filter(food=>food.name.startsWith('Vollkornnudeln')).length,2);
});
