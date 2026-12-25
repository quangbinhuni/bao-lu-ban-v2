import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { assess, overall, riverRisk, rainRisk, slideRisk, quakeRisk, stormRisk, shaking, vnDate, MAX_AGE } from '../src/risk.js';
import { PLACES, RIVERS, nearest, fold } from '../src/places.js';
import { fromSnapshot, readOfficial, readRain, readRiver } from '../src/sources.js';

const snap = JSON.parse(readFileSync(new URL('../snapshot.json', import.meta.url)));
const now = Date.parse(snap.at);
const place = (id) => PLACES.find((p) => p.id === id);
const H = 3600e3;
const river = (q, max = q) => ({ at: now, data: { lethuy: { days: [vnDate(now), vnDate(now + 24 * H), vnDate(now + 48 * H)], mean: [q, q, q], max: [max, max, max] } } });

test('bản chụp ngày 25/12/2026: đủ số liệu cho mọi xã, không xã nào báo nguy hiểm', () => {
  for (const p of PLACES) {
    const a = assess(p, fromSnapshot(snap, p), now);
    assert.deepEqual(a.overall.gaps, [], p.name);
    assert.equal(a.overall.level, 0, p.name);
  }
});
test('ngưỡng sông', () => {
  const p = place('le-thuy');
  for (const [q, want] of [[13, 0], [186, 1], [371, 2], [444, 3]]) assert.equal(riverRisk(p, river(q), now).level, want, String(q));
  assert.equal(riverRisk(p, river(20, 400), now).level, 1, 'dự báo xấu nhất vượt lũ thường gặp');
});
test('sông: thiếu ngày hôm nay, giá trị trống hoặc số liệu cũ là không có số liệu', () => {
  const p = place('le-thuy');
  assert.equal(riverRisk(p, river(13), now + 25 * H).state, 'missing');
  const hole = river(13); hole.data.lethuy.mean[1] = null;
  assert.equal(riverRisk(p, hole, now).level, null);
  const old = river(13); old.data.lethuy.days = ['2026-12-01', '2026-12-02', '2026-12-03'];
  assert.equal(riverRisk(p, old, now).level, null);
  assert.equal(riverRisk(place('khe-sanh'), river(13), now).state, 'none');
});
test('ngưỡng mưa', () => {
  for (const [mm, want] of [[0, 0], [49.9, 0], [50, 1], [100, 2], [200, 3]]) assert.equal(rainRisk({ at: now, data: { past: 0, next: mm } }, now).level, want);
  assert.equal(rainRisk({ at: now, data: { past: NaN, next: 3 } }, now).level, null);
});
test('mưa: thiếu giờ thì không cộng', () => {
  const t0 = Math.floor(now / H) * 3600; const time = [...Array(72)].map((_, i) => t0 + (i - 30) * 3600);
  const mm = time.map(() => 2);
  const r = readRain({ hourly: { time, precipitation: mm } }, now);
  assert.equal(r.past, 48); assert.equal(r.next, 48);
  mm[25] = null;
  assert.ok(Number.isNaN(readRain({ hourly: { time, precipitation: mm } }, now).past));
});
const row = (o) => ({ code: 1797, commune: 'Tà Rụt', province: 'Quảng Trị', slide: 'Cao', flood: 'Trung bình', ...o });
test('cảnh báo chính thức: theo mã, theo tên, đúng tỉnh', () => {
  const src = (...rows) => ({ at: now, data: { rows } });
  assert.equal(slideRisk(place('ta-rut'), src(row()), now).level, 2);
  assert.match(slideRisk(place('ta-rut'), src(row()), now).text, /sạt lở đất mức cao/);
  assert.equal(slideRisk(place('dong-ha'), src(row({ code: 9999, commune: 'P. Đông Hà', slide: 'Rất cao' })), now).level, 3);
  assert.equal(slideRisk(place('dong-ha'), src(row({ code: 9999, commune: 'P. Nam Đông Hà' })), now).level, 0);
  assert.equal(slideRisk(place('dong-ha'), src(row({ code: 9999, commune: 'Đông Hà', province: 'Hà Tĩnh' })), now).level, 0);
  assert.equal(slideRisk(place('ta-rut'), src(row({ slide: 'Cực kỳ cao' })), now).level, null, 'mức lạ không được coi là an toàn');
  assert.equal(slideRisk(place('ta-rut'), src(row()), now + 4 * H).level, null, 'danh sách cũ');
});
test('danh sách trống trên cả nước không phải là "không có cảnh báo"', () => {
  assert.equal(readOfficial([]), null);
  assert.equal(readOfficial([null]), null);
  assert.throws(() => readOfficial({ error: 1 }));
});
test('động đất', () => {
  const p = place('khe-sanh'); const q = (mag, lat, lon, ago = 1) => ({ at: now, data: [{ mag, lat, lon, depth: 10, time: now - ago * H }] });
  assert.equal(quakeRisk(p, q(4.6, 16.9, 95.66), now).level, 0);
  assert.equal(quakeRisk(p, q(5, 16.7, 106.9), now).level >= 2, true);
  assert.equal(quakeRisk(p, q(6.5, 16.65, 106.75), now).level, 3);
  assert.equal(quakeRisk(p, q(6.5, 16.65, 106.75, 30), now).level, 0);
  assert.ok(shaking(7, 1000, 10) < 4.5);
});
test('bão', () => {
  const s = (lat, lon) => ({ at: now, data: [{ name: 'X', lat, lon }] });
  assert.equal(stormRisk(place('dong-hoi'), s(17, 113), now).level, 1);
  assert.equal(stormRisk(place('dong-hoi'), s(17, 108), now).level, 3);
  assert.equal(stormRisk(place('dong-hoi'), { at: now, data: [] }, now).level, 0);
});
test('mức chung: thiếu nguồn thì không nói "chưa thấy nguy hiểm"', () => {
  const ok = { level: 0, state: 'ok' }; const gone = { level: null, state: 'missing' }; const none = { level: null, state: 'none' };
  assert.equal(overall({ a: ok, b: gone }).level, null);
  assert.equal(overall({ a: ok, b: gone }).title, 'Chưa đủ số liệu');
  assert.equal(overall({ a: gone }).title, 'Không có số liệu');
  assert.equal(overall({ a: ok, b: none }).level, 0);
  assert.equal(overall({ a: { level: 3, state: 'ok' }, b: gone }).level, 3, 'nguy hiểm vẫn hiện dù thiếu nguồn khác');
});
test('mọi nguồn đều có hạn dùng và hết hạn là mất mức', () => {
  const p = place('dong-ha'); const d = fromSnapshot(snap, p);
  assert.equal(assess(p, d, now + Math.max(...Object.values(MAX_AGE)) + H).overall.level, null);
  assert.equal(assess(p, {}, now).overall.title, 'Không có số liệu');
});
test('xã gần nhất và ngoài vùng', () => {
  assert.equal(nearest({ lat: 17.22, lon: 106.79 }).place.id, 'le-thuy');
  assert.equal(nearest({ lat: 21.03, lon: 105.85 }), null);
  assert.equal(new Set(PLACES.map((p) => p.id)).size, PLACES.length);
  assert.equal(fold('P. Đông Hà'), 'dong ha');
  for (const p of PLACES) if (p.river) assert.ok(RIVERS[p.river], p.name);
});
test('số liệu sông sai dạng thì báo lỗi', () => { assert.throws(() => readRiver(['a', 'b'], [{}])); assert.throws(() => readRiver(['a'], { error: true })); });
