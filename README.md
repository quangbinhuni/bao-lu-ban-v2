# Báo lũ bản, bản cả nước (thử nghiệm)

Chạy thử: https://quangbinhuni.github.io/bao-lu-ban-v2/ . Khi có thiên tai thật, hãy theo bản tin chính thức và chính quyền địa phương, và gọi 112 khi cần cứu.

Bản đồ Việt Nam tô màu theo tình hình lúc này: lũ quét, sạt lở, lũ sông, mưa, gió, sóng biển, bão, động đất. Đủ 34 tỉnh, thành phố và 3.321 xã, phường, đặc khu, gồm Hoàng Sa và Trường Sa. Có lớp ảnh vệ tinh, mô phỏng nước dâng ở ba vùng và nút cầu cứu.

- `npm test`: các phép thử. `npm start`: mở http://localhost:8080.
- `src/risk.js`: mọi ngưỡng. `src/hot.js`: gom tình hình theo tỉnh và đảo. `src/country.js`, `src/vnmap.js`: bản đồ đầu trang. `src/sky.js`: ảnh vệ tinh. `src/sources.js`: nơi lấy số liệu. `src/places.js`: danh sách xã và tìm xã. `src/points.js`: các điểm đọc sông có ngưỡng tính sẵn. `src/flood.js`: mô hình nước dâng. `src/sos.js`: tin cầu cứu.
- `maps/xa.json`, `maps/xa/`, `maps/vn.json`: tên và ranh giới xã, tỉnh, đảo, đã rút gọn để tải nhanh.
- `server/Code.gs`: nơi nhận thư diễn tập, chạy bằng Google Apps Script, chỉ gửi về hộp thư của người triển khai.

## Khi nào hiện nút cầu cứu
Chỉ khi máy đã đo được vị trí (sai số tối đa 3 km) và xã ở đó đang ở mức Nguy hiểm hoặc Rất nguy hiểm. Xem xã khác không làm nút đổi theo. Mất mạng hay thiếu số liệu giữa chừng thì nút được giữ, tối đa 24 giờ sau lần báo nguy hiểm cuối khi mở lại trang. Lúc thường chỉ có dòng gọi 112 ở cuối trang.

## Giới hạn
- Mức nguy hiểm do ứng dụng tự xếp, không phải cấp độ rủi ro thiên tai chính thức.
- Cảnh báo lũ quét, sạt lở có đủ mọi xã trong bản tin. Bản đồ cả nước chỉ đọc mưa, gió, nước sông ở khoảng tám mươi điểm; khi chọn một xã thì đọc riêng cho xã đó.
- Lũ sông lấy từ mô hình toàn cầu, tính mỗi ngày một lần, so với hai mươi mốt năm đã qua của chính nơi đó. Không phải trạm đo. Chưa có số liệu xả hồ chứa, thủy triều, sóng thần.
- Mô phỏng nước dâng chỉ có ở Lệ Thủy, Đông Hà, Đồng Hới. Mực nước được chỉnh theo chính ảnh vệ tinh ngày 18/10/2020 nên con số trùng khớp ngày đó chưa phải là kiểm chứng độc lập.
- Ảnh mây có mười phút một lần và luôn ghi giờ chụp; ảnh ra-đa mặt đất vài ngày mới có một lần.
- Danh sách cảnh báo lũ quét và ảnh Himawari đọc từ trang công khai, qua đường dẫn không có tài liệu. Cần xin phép trước khi dùng rộng.
- Thư cầu cứu chỉ là diễn tập. Không có đội cứu hộ nào nhận.

## Nguồn và giấy phép
Mã nguồn MIT. Số liệu: Trung tâm Dự báo khí tượng thủy văn quốc gia; Open-Meteo (CC BY 4.0, miễn phí cho việc phi thương mại, có hạn mức mỗi ngày); GloFAS và Sentinel-1 (Copernicus); Himawari-9 (Cơ quan Khí tượng Nhật Bản); NASA GIBS; Copernicus DEM GLO-30; JRC Global Surface Water; Microsoft Planetary Computer; USGS; GDACS. Danh sách và ranh giới xã: thanglequoc/vietnamese-provinces-database 5.2.0 (MIT), ranh giới gốc từ sapnhap.bando.com.vn, cập nhật tới 20/9/2026.
