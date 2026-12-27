# HOLO 3D 0.2 · Phạm vi triển khai

| Mốc | Đã có trong ứng dụng | Giới hạn |
| --- | --- | --- |
| G3 | Chọn, đổi tên và màu, nhân bản, xóa, chỉnh ba trục, đặt lại, hoàn tác, lưu và mở JSON | 24 vật thể, 50 bước lịch sử, cảnh phẳng |
| G4 | Ba vật thể dựng từ hình học, nhãn theo camera, lưới, hai mức đồ họa, vẽ theo thay đổi | Vật thể chọn được cả qua danh sách, không có bộ dựng WebGPU |
| G5 | HOLO Project Space với bản chụp có mã commit và GitHub REST công khai | Không lưu thông tin đăng nhập hoặc đọc kho riêng |
| G6 | HOLO Knowledge Space với quan hệ SI, dữ liệu hành tinh và nguồn | Hai bộ dữ liệu có sẵn, chưa có kho tổng hợp mọi ngành |
| G7 | Xem GLB 2.0 tĩnh, ghi nhận tên, thời điểm, bản quyền khai báo và SHA-256 khi Web Crypto khả dụng | Không tạo mô hình từ ảnh, không nhận tài nguyên ngoài |
| G8 | Chọn đại lượng, so sánh bằng thanh tuyến tính và biểu tượng 3D | Bố trí hành tinh minh họa, không dự báo vị trí |
| G9 | Tệp âm thanh do người dùng chọn và PannerNode HRTF | Vị trí trái/phải trong hệ quy chiếu người nghe, độc lập với camera |
| G10 | Chạm, kéo, chụm hai ngón, nút và bàn phím | Không dùng cảm biến hay camera nhận dạng bàn tay |
| G11 | Tìm kiếm có dấu hoặc không dấu, câu hỏi theo mẫu có nguồn và từ chối ngoài phạm vi | Không gọi mô hình ngôn ngữ |
| G12 | Kiểm tra WebXR theo yêu cầu, chế độ xem thử immersive-vr khi có hỗ trợ | Cần xác minh trên kính thật, chưa có AR |

## Hợp đồng và giới hạn

- `holo-scene/1` chứa `format` và `entities`. Mỗi mục có `id`, `name`, `kind`, `color` và `transform` gồm ba bộ ba số `position`, `rotation` (radian) và `scale`. Kích thước tối đa 64 KiB UTF-8. ID duy nhất. Giá trị hữu hạn và tỉ lệ dương. Chỉ thay thế cảnh sau khi đọc thành công. Tệp Sun dùng hợp đồng riêng.
- GLB tối đa 12 MiB, một cảnh, 128 nút, 128 nhóm tam giác, tổng tối đa 300.000 đỉnh. Mô hình tự chứa, không ảnh, hoạt ảnh, skin, URI, nén hay phần mở rộng. Trình xem căn giữa và đổi tỉ lệ để vừa khung. Âm thanh tối đa 32 MiB theo định dạng trình duyệt hỗ trợ. Không tải tệp lên máy chủ.
- GitHub chỉ được gọi khi bấm tải hoặc chuyển nhánh. Cây và package.json gắn với commit đã đọc. Danh sách vấn đề, pull request và bản phát hành thuộc cấp kho. Mỗi trang hiển thị tối đa mười nút con. Đọc tối đa 20.000 mục trong cây, 100 nhánh, 30 commit, 30 bản phát hành, 100 pull request mở và 100 mục từ API issues trước khi lọc pull request. Lấy tối đa 1.000 tên gói trực tiếp từ dependencies và devDependencies trong package.json gốc. Dữ liệu thiếu có cảnh báo. Bản ngoại tuyến chỉ chứa cây, 11 commit và phụ thuộc của bản chụp. Nguồn [GitHub Trees](https://docs.github.com/en/rest/git/trees) và [Contents](https://docs.github.com/en/rest/repos/contents).
- Vẽ lại theo thay đổi trừ khi bật tự xoay hoặc vào VR. Mức tiết kiệm giới hạn tỉ lệ điểm ảnh ở 1, giảm số hạt, tắt khử răng cưa. Trên thiết bị không hỗ trợ WebGL 2, dùng danh sách và bảng thuộc tính.

## Dữ liệu học tập

Đối chiếu ngày 27/12/2026. Lời Việt và cách trình bày do dự án biên soạn. Giá trị trích từ bảng tham chiếu, quyền đối với từng nguồn giữ nguyên.

- [NASA/JPL · Planetary Physical Parameters](https://ssd.jpl.nasa.gov/planets/phys_par.html) cung cấp bán kính trung bình (km), khối lượng (10²⁴ kg) và chu kỳ quỹ đạo thiên văn (năm). Dùng giá trị trung tâm. Bán kính biểu tượng bằng 0,18 + 0,38 lần căn bậc hai của tỉ số với giá trị lớn nhất. Các thanh dùng tỉ lệ tuyến tính.
- [NIST · SP 811, chương 4](https://www.nist.gov/pml/special-publication-811/nist-guide-si-chapter-4-two-classes-si-units-and-si-prefixes) cung cấp ký hiệu và quan hệ đơn vị ở bảng 1–3. Đồ thị nối đơn vị được chọn với các thành phần và những đơn vị dùng nó. Cạnh là quan hệ biểu diễn, không phải quan hệ nhân quả.

## Kiểm chứng tiếp trên thiết bị

Mở cả hai mức đồ họa trên điện thoại đích, kiểm tra thao tác chạm và chọn vật thể, ghi thời gian khung hình khi tự xoay và mức bộ nhớ với cảnh 24 vật thể. Với kính WebXR, dùng HTTPS, kiểm tra vào và thoát phiên, vị trí cảnh cùng khả năng phục hồi camera. Ghi rõ thiết bị, hệ điều hành, trình duyệt và kết quả đo trước khi đánh dấu hoàn tất.
