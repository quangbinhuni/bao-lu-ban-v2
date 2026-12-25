// Xã, phường của tỉnh Quảng Trị (từ 7/2025) mà ứng dụng có dữ liệu. Mã xã lấy từ hệ thống cảnh báo lũ quét của
// Trung tâm Dự báo khí tượng thủy văn quốc gia; mã 0 nghĩa là chưa thấy mã, khi đó đối chiếu theo tên.
// [mã xã, tên, vĩ độ, kinh độ, điểm sông]
const ROWS = [
  [1735, 'Đồng Sơn', 17.422, 106.552, 'donghoi'],
  [1737, 'Minh Hóa', 17.796, 105.978, null],
  [1738, 'Dân Hóa', 17.752, 105.771, null],
  [1739, 'Tân Thành', 17.872, 105.81, null],
  [1740, 'Kim Điền', 17.826, 105.871, null],
  [1741, 'Kim Phú', 17.772, 106.069, null],
  [1742, 'Đồng Lê', 17.874, 106.012, 'dongle'],
  [1743, 'Tuyên Sơn', 18.044, 105.913, null],
  [1744, 'Tuyên Lâm', 17.934, 105.768, null],
  [1745, 'Tuyên Phú', 17.858, 106.122, 'dongle'],
  [1746, 'Tuyên Bình', 17.84, 106.213, 'dongle'],
  [1747, 'Tuyên Hóa', 17.789, 106.25, 'badon'],
  [1749, 'Phú Trạch', 17.93, 106.42, null],
  [1750, 'Trung Thuần', 17.84, 106.33, null],
  [1751, 'Hòa Trạch', 17.883, 106.369, null],
  [1752, 'Tân Gianh', 17.786, 106.317, 'badon'],
  [1753, 'Quảng Trạch', 17.843, 106.351, null],
  [1755, 'Nam Ba Đồn', 17.733, 106.351, 'badon'],
  [1756, 'Nam Gianh', 17.704, 106.383, 'badon'],
  [1757, 'Hoàn Lão', 17.568, 106.475, null],
  [1758, 'Bắc Trạch', 17.682, 106.452, 'badon'],
  [1759, 'Phong Nha', 17.622, 106.265, 'phongnha'],
  [1760, 'Bố Trạch', 17.6, 106.4, null],
  [1761, 'Thượng Trạch', 17.449, 106.09, null],
  [1762, 'Đông Trạch', 17.641, 106.456, null],
  [1763, 'Nam Trạch', 17.463, 106.494, null],
  [1764, 'Trường Sơn', 17.253, 106.423, null],
  [1765, 'Quảng Ninh', 17.394, 106.593, 'donghoi'],
  [1767, 'Trường Ninh', 17.334, 106.638, 'donghoi'],
  [1768, 'Lệ Ninh', 17.25, 106.69, 'lethuy'],
  [1773, 'Trường Phú', 17.206, 106.72, 'lethuy'],
  [1774, 'Kim Ngân', 17.046, 106.748, null],
  [1777, 'Quảng Trị', 16.747, 107.187, 'quangtri'],
  [1779, 'Bến Quan', 16.937, 106.805, null],
  [1783, 'Khe Sanh', 16.623, 106.732, null],
  [1784, 'Lao Bảo', 16.627, 106.6, null],
  [1785, 'Hướng Lập', 16.932, 106.623, null],
  [1786, 'Hướng Phùng', 16.727, 106.596, null],
  [1787, 'Tân Lập', 16.614, 106.688, null],
  [1788, 'A Dơi', 16.488, 106.748, null],
  [1789, 'Lìa', 16.484, 106.709, null],
  [1793, 'Cồn Tiên', 16.89, 106.88, null],
  [1794, 'Hướng Hiệp', 16.703, 106.877, 'dakrong'],
  [1795, 'Đakrông', 16.652, 106.835, 'dakrong'],
  [1796, 'Ba Lòng', 16.621, 107.024, 'dakrong'],
  [1797, 'Tà Rụt', 16.427, 107.008, 'tarut'],
  [1798, 'La Lay', 16.353, 106.979, 'tarut'],
  [1799, 'Cam Lộ', 16.776, 106.95, 'dongha'],
  [1800, 'Hiếu Giang', 16.828, 106.958, 'dongha'],
  [1801, 'Triệu Phong', 16.79, 107.16, 'quangtri'],
  [1805, 'Ái Tử', 16.76, 107.13, 'quangtri'],
  [1808, 'Hải Lăng', 16.693, 107.25, 'quangtri'],
  [1809, 'Nam Hải Lăng', 16.617, 107.256, null],
  [0, 'Lệ Thủy', 17.224, 106.789, 'lethuy'],
  [0, 'Đông Hà', 16.816, 107.1, 'dongha'],
  [0, 'Đồng Hới', 17.469, 106.622, 'donghoi'],
  [0, 'Ba Đồn', 17.754, 106.422, 'badon'],
  [0, 'Gio Linh', 16.93, 107.08, null],
  [0, 'Cửa Việt', 16.9, 107.17, 'dongha'],
  [0, 'Vĩnh Linh', 17.06, 107.01, null],
];
export const PLACES = ROWS.map(([code, name, lat, lon, river]) => ({ id: fold(name).replace(/ /g, '-'), code, name, lat, lon, river }))
  .sort((a, b) => a.name.localeCompare(b.name, 'vi'));

// Điểm đọc lưu lượng của mô hình GloFAS. q2, q5, top: lưu lượng ngày lớn nhất trong năm, giai đoạn 2005-2025
// (21 năm), lần lượt là giá trị giữa, giá trị cao thứ năm và giá trị cao nhất.
export const RIVERS = {
  dongha: { lat: 16.825, lon: 107.075, name: 'sông Hiếu', q2: 2285, q5: 2660, top: 4226 },
  quangtri: { lat: 16.725, lon: 107.125, name: 'sông Thạch Hãn', q2: 1544, q5: 1904, top: 2930 },
  lethuy: { lat: 17.275, lon: 106.725, name: 'sông Kiến Giang', q2: 371, q5: 444, top: 636 },
  donghoi: { lat: 17.425, lon: 106.575, name: 'sông Nhật Lệ', q2: 1373, q5: 1534, top: 2349 },
  badon: { lat: 17.725, lon: 106.375, name: 'sông Gianh', q2: 1990, q5: 2703, top: 6280 },
  dongle: { lat: 17.875, lon: 106.025, name: 'sông Gianh', q2: 884, q5: 1188, top: 2274 },
  phongnha: { lat: 17.675, lon: 106.325, name: 'sông Son', q2: 636, q5: 896, top: 1509 },
  dakrong: { lat: 16.675, lon: 106.875, name: 'sông Đakrông', q2: 1383, q5: 1693, top: 2511 },
  tarut: { lat: 16.375, lon: 106.975, name: 'sông Đakrông', q2: 270, q5: 329, top: 504 },
};

export function fold(s) {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase()
    .replace(/^(p\.|x\.|tt\.|phuong|xa|thi tran|dac khu)\s*/, '').trim();
}

export function km(a, b) {
  const r = Math.PI / 180;
  const x = (b.lon - a.lon) * r * Math.cos(((a.lat + b.lat) / 2) * r);
  return Math.hypot(x, (b.lat - a.lat) * r) * 6371;
}

/** Xã gần nhất, hoặc null khi cách hơn 20 km: ngoài đó ứng dụng không có dữ liệu. */
export function nearest(point) {
  let best = null;
  for (const p of PLACES) { const d = km(point, p); if (!best || d < best.d) best = { place: p, d }; }
  return best && best.d <= 20 ? best : null;
}
