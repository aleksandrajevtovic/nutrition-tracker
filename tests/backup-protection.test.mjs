import 'fake-indexeddb/auto';
import assert from 'node:assert/strict';
import test from 'node:test';
import {loadTypeScript} from './helpers/typescript.mjs';
const {backupReminderDue, backupReminderInterval} = await loadTypeScript(new URL('../src/backup.ts', import.meta.url));
const db = await loadTypeScript(new URL('../src/db.ts', import.meta.url));

test('backup reminders respect data, exports, dismissal and the seven-day boundary', () => {
  const now = Date.parse('2026-12-05T12:00:00Z');
  assert.equal(backupReminderDue(null, false, 0, now), false);
  assert.equal(backupReminderDue(null, true, 0, now), true);
  assert.equal(backupReminderDue(null, true, now + 1, now), false);
  assert.equal(backupReminderDue(null, true, now, now), true);
  assert.equal(backupReminderDue(new Date(now - backupReminderInterval + 1).toISOString(), true, 0, now), false);
  assert.equal(backupReminderDue(new Date(now - backupReminderInterval).toISOString(), true, 0, now), true);
  assert.equal(backupReminderDue(new Date(now + backupReminderInterval).toISOString(), true, 0, now), false);
});

test('backup inspection validates all contents without replacing saved data', async () => {
  const food={id:'saved',name:'Joghurt',brand:'',kcal:100,protein:5,carbs:10,sugar:2,fat:2,fiber:0,portionName:'1 Portion',portionGrams:100,createdAt:'2026-12-05T00:00:00Z'};
  await db.saveFood(food);
  const before = await db.getBackup();
  const inspected = db.validateBackup({version:1,foods:[],entries:[]});
  assert.equal(inspected.backup.foods.length, 0);
  assert.equal(inspected.weights, undefined);
  assert.equal(inspected.drinks, undefined);
  assert.throws(() => db.validateBackup({version:6,foods:[food],entries:[{id:'invalid'}]}));
  assert.deepEqual((await db.getBackup()).foods, before.foods);
  assert.equal(await db.reconnectDatabase(), await db.dbPromise);
});
