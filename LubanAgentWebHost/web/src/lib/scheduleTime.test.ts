import test from 'node:test';
import assert from 'node:assert/strict';
import {
  describeCron, utcOffsetLabel, runStats, toLocalInput, fromLocalInput, formatServerTime,
  buildTriggerPayload,
} from './scheduleTime.ts';

test('describeCron 命中预设，否则原样', () => {
  assert.equal(describeCron('0 9 * * *'), '每天 09:00');
  assert.equal(describeCron('5 4 * * *'), '5 4 * * *');
});

test('utcOffsetLabel', () => {
  assert.equal(utcOffsetLabel(480), 'UTC+8');
  assert.equal(utcOffsetLabel(-300), 'UTC-5');
  assert.equal(utcOffsetLabel(330), 'UTC+5:30');
});

test('runStats 不计 Skipped/Running', () => {
  const s = runStats([
    { status: 'Success', durationMs: 100 }, { status: 'Failed', durationMs: 300 },
    { status: 'Skipped' }, { status: 'Running' },
  ] as any);
  assert.deepEqual(s, { total: 2, success: 1, failed: 1, avgDurationMs: 200 });
});

test('toLocalInput/fromLocalInput 往返', () => {
  assert.equal(toLocalInput('2026-12-29T09:00'), '2026-12-29T09:00');
  assert.equal(fromLocalInput('2026-12-29T09:00'), '2026-12-29T09:00');
});

test('formatServerTime 字面截取', () => {
  assert.equal(formatServerTime('2026-12-29T09:00:00'), '2026-12-29 09:00');
});

test('buildTriggerPayload 校验分支', () => {
  assert.equal(buildTriggerPayload('Cron', { cron: '' }, null).error, 'schedule.err.cronInvalid');
  assert.equal(buildTriggerPayload('Cron', { cron: '0 0 9 * * *' }, null).error, 'schedule.err.cronInvalid');
  assert.equal(buildTriggerPayload('Once', { runAt: '2020-01-01T09:00' }, '2026-12-28T10:00').error, 'schedule.err.runAtPast');
  assert.deepEqual(buildTriggerPayload('Cron', { cron: '0 9 * * *' }, null).payload, { triggerType: 'Cron', cron: '0 9 * * *' });
});
