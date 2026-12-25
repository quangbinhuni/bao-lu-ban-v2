// Đổi số liệu thành mức nguy hiểm. Hàm thuần, không gọi mạng, để thử được từng ngưỡng.
// Đây là mức riêng của ứng dụng, KHÔNG phải "cấp độ rủi ro thiên tai" do Nhà nước công bố.
import { fold, km, RIVERS } from './places.js';

const HOUR = 3600e3;
/** Số liệu cũ hơn mức này thì coi như không có. */
export const MAX_AGE = { river: 24 * HOUR, rain: 3 * HOUR, official: 3 * HOUR, quakes: 2 * HOUR, storms: 12 * HOUR };

export const LEVELS = ['Chưa thấy nguy hiểm', 'Chú ý', 'Nguy hiểm', 'Rất nguy hiểm'];
export const usable = (src, kind, now) => Boolean(src?.data) && now - src.at <= MAX_AGE[kind] && src.at - now < HOUR;

const missing = (text) => ({ level: null, state: 'missing', text });
const some = (level, text, extra = {}) => ({ level, state: 'ok', text, ...extra });
const round = (x) => (x >= 10 ? Math.round(x) : Math.round(x * 10) / 10).toLocaleString('vi-VN');

export function riverRisk(place, src, now) {
  if (!place.river) return { level: null, state: 'none', text: 'Ứng dụng chưa theo dõi sông ở nơi này.' };
  if (!usable(src, 'river', now)) return missing('Chưa nhận được số liệu sông mới.');
  const r = RIVERS[place.river];
  const d = src.data[place.river];
  const today = d ? d.days.indexOf(vnDate(now)) : -1;
  const mean = d?.mean.slice(today, today + 3) ?? [];
  if (today < 0 || !mean.length || mean.some((q) => q == null)) return missing('Số liệu sông thiếu ngày hôm nay.');
  const peak = Math.max(...mean);
  const high = Math.max(peak, ...d.max.slice(today, today + 3).filter((q) => q != null));
  let level = peak >= r.q5 ? 3 : peak >= r.q2 ? 2 : peak >= r.q2 / 2 ? 1 : 0;
  if (!level && high >= r.q2) level = 1;
  const pct = Math.max(1, Math.round((peak / r.q2) * 100));
  const text = [`Nước ${r.name} thấp trong ba ngày tới.`, `Nước ${r.name} đang cao hoặc sắp lên.`, `Nước ${r.name} ngang trận lũ thường gặp mỗi năm.`, `Nước ${r.name} ngang trận lũ lớn, vài năm mới có một lần.`][level];
  return some(level, text, { detail: `Lượng nước cao nhất trong ba ngày tới bằng khoảng ${pct}% một trận lũ thường gặp hằng năm.` });
}

export function rainRisk(src, now) {
  if (!usable(src, 'rain', now)) return missing('Chưa nhận được số liệu mưa mới.');
  const { past, next } = src.data;
  if (![past, next].every(Number.isFinite)) return missing('Số liệu mưa bị thiếu.');
  const most = Math.max(past, next);
  const level = most >= 200 ? 3 : most >= 100 ? 2 : most >= 50 ? 1 : 0;
  const text = ['Không có mưa to.', 'Mưa to.', 'Mưa rất to.', 'Mưa đặc biệt to.'][level];
  return some(level, text, { detail: `24 giờ qua khoảng ${round(past)} mm, 24 giờ tới khoảng ${round(next)} mm. Từ 50 mm trong một ngày là mưa to.` });
}

const WORDS = { 'trung bình': 1, cao: 2, 'rất cao': 3 };
export function slideRisk(place, src, now) {
  if (place.outside) return { level: null, state: 'none', text: 'Ngoài vùng thử nghiệm.' };
  if (!usable(src, 'official', now)) return missing('Chưa nhận được danh sách cảnh báo mới.');
  const hit = src.data.rows.filter((r) => fold(r.province) === 'quang tri' && ((place.code && r.code === place.code) || fold(r.commune) === fold(place.name)));
  let level = 0; let words = [];
  for (const r of hit) for (const [kind, value] of [['lũ quét', r.flood], ['sạt lở đất', r.slide]]) {
    if (!value) continue;
    const v = WORDS[String(value).trim().toLowerCase()];
    if (!v) return missing('Cảnh báo có mức lạ, chưa đọc được.');
    if (v > level) { level = v; words = []; }
    if (v === level) words.push(kind);
  }
  if (!level) return some(0, 'Xã này không có trong danh sách cảnh báo.', { detail: 'Danh sách cho sáu giờ tới. Không có tên không có nghĩa là chắc chắn an toàn.' });
  const name = ['', 'trung bình', 'cao', 'rất cao'][level];
  return some(level, `Nguy cơ ${[...new Set(words)].join(' và ')} mức ${name}.`, { detail: 'Mức này do cơ quan khí tượng thủy văn quốc gia đưa ra cho sáu giờ tới.' });
}

/** Độ rung ước tính (thang 1-12) từ độ lớn và khoảng cách. Công thức gần đúng, chỉ để xếp mức. */
export const shaking = (mag, dist, depth) => 1.5 * mag - 3.5 * Math.log10(Math.max(5, Math.hypot(dist, depth || 10))) + 3;

export function quakeRisk(place, src, now) {
  if (!usable(src, 'quakes', now)) return missing('Chưa nhận được số liệu động đất mới.');
  let top = null;
  for (const q of src.data) {
    const age = now - q.time;
    if (age < -HOUR || age > 24 * HOUR) continue;
    const d = km(place, q); const i = shaking(q.mag, d, q.depth);
    if (!top || i > top.i) top = { ...q, d, i };
  }
  const level = !top || top.i < 3.5 ? 0 : top.i < 5 ? 1 : top.i < 7 ? 2 : 3;
  if (!level) return some(0, 'Không có động đất đáng kể trong 24 giờ qua.', { detail: 'Trận rất nhỏ có thể không có trong danh sách quốc tế.' });
  return some(level, ['', 'Có thể thấy rung nhẹ.', 'Rung mạnh, đồ vật có thể rơi.', 'Rung rất mạnh, nhà có thể hư hại.'][level], { detail: `Động đất độ lớn ${round(top.mag)}, cách đây khoảng ${Math.round(top.d)} km.` });
}

export function stormRisk(place, src, now) {
  if (!usable(src, 'storms', now)) return missing('Chưa nhận được số liệu bão mới.');
  let best = null;
  for (const s of src.data) { const d = km(place, s); if (!best || d < best.d) best = { ...s, d }; }
  const level = !best || best.d > 1000 ? 0 : best.d > 500 ? 1 : best.d > 200 ? 2 : 3;
  if (!level) return some(0, 'Không có bão trong vòng 1.000 km.', { detail: 'Vị trí tâm bão lấy từ hệ thống cảnh báo thiên tai toàn cầu.' });
  return some(level, `Bão ${best.name} cách đây khoảng ${Math.round(best.d / 10) * 10} km.`, { detail: 'Xem đường đi của bão ở bản tin chính thức.' });
}

export const HAZARDS = { slide: 'Lũ quét, sạt lở', river: 'Lũ sông', rain: 'Mưa', storm: 'Bão', quake: 'Động đất' };

const ADVICE = [
  'Vẫn để ý trời và nước quanh nhà.',
  'Theo dõi tin báo. Sạc điện thoại, chuẩn bị đèn pin và nước uống.',
  'Không đi qua ngầm, suối. Đưa người già, trẻ nhỏ lên chỗ cao.',
  'Lên chỗ cao ngay. Cần cứu thì gọi 112.',
];
const QUAKE_ADVICE = ['', 'Đứng xa tường nứt và đồ dễ rơi.', 'Chui xuống gầm bàn chắc, che đầu. Hết rung thì ra chỗ trống.', 'Ra chỗ trống khi hết rung. Đề phòng rung tiếp. Cần cứu thì gọi 112.'];

/** Mức chung là mức cao nhất. Thiếu số liệu thì không bao giờ nói "chưa thấy nguy hiểm". */
export function overall(risks) {
  const known = Object.entries(risks).filter(([, r]) => r.level != null);
  const gaps = Object.entries(risks).filter(([, r]) => r.state === 'missing').map(([k]) => k);
  const level = known.length ? Math.max(...known.map(([, r]) => r.level)) : null;
  if (level == null || (level === 0 && gaps.length)) {
    return { level: null, title: known.length ? 'Chưa đủ số liệu' : 'Không có số liệu', advice: 'Hãy nhìn trời, nhìn nước và nghe loa của xã. Cần cứu thì gọi 112.', gaps };
  }
  const cause = known.filter(([, r]) => r.level === level).map(([k]) => k);
  const quakeOnly = level > 0 && cause.length === 1 && cause[0] === 'quake';
  return { level, title: LEVELS[level], advice: quakeOnly ? QUAKE_ADVICE[level] : ADVICE[level], cause: level ? cause : [], gaps };
}

export function assess(place, data, now) {
  const risks = {
    slide: slideRisk(place, data.official, now), river: riverRisk(place, data.river, now),
    rain: rainRisk(data.rain, now), storm: stormRisk(place, data.storms, now), quake: quakeRisk(place, data.quakes, now),
  };
  return { risks, overall: overall(risks) };
}

/** Ngày theo giờ Việt Nam, dạng 2026-12-25. */
export const vnDate = (ms) => new Date(ms + 7 * HOUR).toISOString().slice(0, 10);
