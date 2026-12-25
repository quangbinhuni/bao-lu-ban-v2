// Lấy số liệu thật, thẳng từ trình duyệt của người dùng, không cần khóa.
// Mỗi hàm trả { at, data }: `at` là lúc nguồn cập nhật (nếu nguồn có nói) hoặc lúc tải về.
import { RIVERS } from './places.js';
import { vnDate } from './risk.js';

const HOUR = 3600e3;
const TIMEOUT = 15000;

async function json(url, options = {}) {
  let last;
  for (let i = 0; i < 2; i++) {
    try {
      const res = await fetch(url, { ...options, signal: AbortSignal.timeout(TIMEOUT) });
      if (!res.ok) throw new Error(`Máy chủ trả lời ${res.status}`);
      return await res.json();
    } catch (e) { last = e; }
  }
  throw last;
}

export async function river() {
  const keys = Object.keys(RIVERS);
  const pick = (k) => keys.map((r) => RIVERS[r][k]).join(',');
  const list = await json(`https://flood-api.open-meteo.com/v1/flood?latitude=${pick('lat')}&longitude=${pick('lon')}&daily=river_discharge,river_discharge_max&past_days=3&forecast_days=7`);
  return { at: Date.now(), data: readRiver(keys, list) };
}
export function readRiver(keys, list) {
  if (!Array.isArray(list) || list.length !== keys.length) throw new Error('Số liệu sông sai dạng');
  return Object.fromEntries(keys.map((k, i) => [k, { days: list[i].daily.time, mean: list[i].daily.river_discharge, max: list[i].daily.river_discharge_max }]));
}

export async function rain(place) {
  const r = await json(`https://api.open-meteo.com/v1/forecast?latitude=${place.lat.toFixed(2)}&longitude=${place.lon.toFixed(2)}&hourly=precipitation&past_days=1&forecast_days=2&timeformat=unixtime&timezone=UTC`);
  return { at: Date.now(), data: readRain(r, Date.now()) };
}
export function readRain(r, now) {
  const { time, precipitation: mm } = r.hourly;
  // Mỗi giá trị là lượng mưa của một giờ trước mốc giờ đó.
  const sum = (from, to) => {
    const part = mm.filter((_, i) => time[i] * 1000 > from && time[i] * 1000 <= to);
    return part.length >= 23 && part.every(Number.isFinite) ? part.reduce((a, b) => a + b, 0) : NaN;
  };
  return { past: sum(now - 24 * HOUR, now), next: sum(now, now + 24 * HOUR) };
}

/** Danh sách xã có nguy cơ lũ quét, sạt lở trong sáu giờ tới, từ hệ thống công khai của cơ quan khí tượng thủy văn. */
export async function official(now = Date.now()) {
  for (let back = 0; back < 3; back++) {
    const t = new Date(now + 7 * HOUR - back * HOUR).toISOString();
    const body = new URLSearchParams({ sogiodubao: '6', date: `${t.slice(0, 10)} ${t.slice(11, 13)}:00:00` });
    const list = await json('https://luquetsatlo.nchmf.gov.vn/LayerMapBox/getDSCanhbaoSLLQ', { method: 'POST', body });
    const got = readOfficial(list);
    if (got) return got;
  }
  // Ba giờ liền không có dòng nào trên cả nước: không phân biệt được "không có cảnh báo" với "hệ thống ngừng".
  throw new Error('Danh sách cảnh báo trống');
}
export function readOfficial(list) {
  if (!Array.isArray(list)) throw new Error('Danh sách cảnh báo sai dạng');
  const rows = list.filter(Boolean).map((x) => ({ code: x.commune_id_2cap, commune: x.commune_name_2cap ?? '', province: x.provinceName_2cap ?? '', slide: x.nguycosatlo, flood: x.nguycoluquet }));
  const times = list.filter(Boolean).map((x) => Number(/\d+/.exec(x.ngay_capnhat ?? '')?.[0])).filter(Number.isFinite);
  return rows.length && times.length ? { at: Math.max(...times), data: { rows } } : null;
}

export async function quakes(now = Date.now()) {
  const since = new Date(now - 7 * 24 * HOUR).toISOString().slice(0, 19);
  const r = await json(`https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&minlatitude=3&maxlatitude=30&minlongitude=92&maxlongitude=125&orderby=time&limit=100&starttime=${since}`);
  return { at: Date.now(), data: r.features.map((f) => ({ mag: f.properties.mag, time: f.properties.time, lon: f.geometry.coordinates[0], lat: f.geometry.coordinates[1], depth: f.geometry.coordinates[2] })).filter((q) => Number.isFinite(q.mag)) };
}

export async function storms() {
  const r = await json('https://www.gdacs.org/gdacsapi/api/events/geteventlist/EVENTS4APP');
  if (!Array.isArray(r.features)) throw new Error('Số liệu bão sai dạng');
  return { at: Date.now(), data: r.features.filter((f) => f.properties.eventtype === 'TC' && String(f.properties.iscurrent) === 'true').map((f) => ({ name: String(f.properties.name).replace(/^Tropical Cyclone\s*/i, ''), lon: f.geometry.coordinates[0], lat: f.geometry.coordinates[1] })) };
}

/** Bản chụp số liệu thật, chỉ dùng cho bản xem thử (nơi trình duyệt chặn gọi ra ngoài). */
export function fromSnapshot(s, place) {
  const at = Date.parse(s.at);
  const first = Date.parse(`${s.river.first}T00:00:00Z`);
  const days = s.river.mean.lethuy.map((_, i) => new Date(first + i * 24 * HOUR).toISOString().slice(0, 10));
  const r = s.rain[place.id];
  return {
    river: { at, data: Object.fromEntries(Object.keys(RIVERS).map((k) => [k, { days, mean: s.river.mean[k], max: s.river.max[k] }])) },
    rain: r ? { at, data: { past: r[0], next: r[1] } } : null,
    official: { at: Date.parse(s.official.updated), data: { rows: s.official.rows.map(([code, commune, province, slide, flood]) => ({ code, commune, province, slide, flood })) } },
    quakes: { at, data: s.quakes.map(([mag, lat, lon, depth, time]) => ({ mag, lat, lon, depth, time })) },
    storms: { at, data: s.storms.map(([name, , lat, lon]) => ({ name, lat, lon })) },
  };
}
export { vnDate };
