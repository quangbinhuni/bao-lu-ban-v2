# Báo lũ bản, bản mới (thử nghiệm)

Chạy thử: https://quangbinhuni.github.io/bao-lu-ban-v2/ . Khi có thiên tai thật, hãy theo bản tin chính thức và chính quyền địa phương, và gọi 112 khi cần cứu.

Xem nhanh mức nguy hiểm ở xã mình: lũ quét, sạt lở, lũ sông, mưa, bão, động đất. Có bản đồ nước dâng mô phỏng và nút cầu cứu.

- `npm test`: 30 phép thử. `npm start`: mở http://localhost:8080.
- `src/risk.js`: mọi ngưỡng. `src/sources.js`: nơi lấy số liệu. `src/flood.js`: mô hình nước dâng. `src/satellite.js`: ảnh Sentinel-1 mới nhất. `src/sos.js`: tin cầu cứu.
- `server/Code.gs`: nơi nhận thư diễn tập, chạy bằng Google Apps Script, chỉ gửi về hộp thư của người triển khai.
- `node build-demo.mjs ra.html`: gộp bản xem thử với số liệu đứng yên trong `snapshot.json`.

## Giới hạn
- Mức nguy hiểm do ứng dụng tự xếp, không phải cấp độ rủi ro thiên tai chính thức.
- Lũ sông lấy từ mô hình toàn cầu, tính mỗi ngày một lần, không phải trạm đo.
- Mực nước mô phỏng được chỉnh theo chính ảnh vệ tinh ngày 18/10/2020 nên con số trùng khớp ngày đó chưa phải là kiểm chứng độc lập.
- Danh sách cảnh báo lũ quét đọc từ trang công khai của cơ quan khí tượng thủy văn, qua đường dẫn không có tài liệu. Cần xin phép trước khi dùng rộng.
- Thư cầu cứu chỉ là diễn tập. Không có đội cứu hộ nào nhận.

## Nguồn và giấy phép
Mã nguồn MIT. Open-Meteo (CC BY 4.0, miễn phí cho việc phi thương mại), GloFAS và Sentinel-1 (Copernicus), Copernicus DEM GLO-30, JRC Global Surface Water, Microsoft Planetary Computer, USGS, GDACS, Trung tâm Dự báo khí tượng thủy văn quốc gia.
