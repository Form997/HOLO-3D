# HAI ĐẤT HOLO 3D

HOLO 3D là ứng dụng tiếng Việt để dựng cảnh, duyệt cấu trúc kho GitHub và khám phá dữ liệu khoa học trên màn hình. Phiên bản 0.2 có bản web và bản HTML độc lập. Thiết bị thiếu WebGL 2 vẫn có thể dùng danh sách và bảng thông tin.

## Chạy thử

Dùng Node.js 20, 22 hoặc 24 cùng npm. Từ thư mục gốc, chạy

```sh
npm ci
npm run dev
```

Mở địa chỉ Vite in ra. Để tạo bản có thể chép sang máy khác, chạy `npm run portable` rồi mở `dist/portable/index.html` bằng trình duyệt. Tệp chứa mã, kiểu chữ và thông báo giấy phép. Có thể dùng khi ngoại tuyến. Chỉ cần mạng khi tải kho công khai hoặc theo một liên kết bên ngoài.

## Tải HTML từ GitHub Actions

Đăng nhập GitHub, mở [HOLO 3D CI](https://github.com/Form997/HOLO-3D/actions/workflows/ci.yml) và chọn lần chạy thành công trên `main` có bước **Upload offline HTML**. Trong mục **Artifacts**, tải `HOLO-3D-v0.2.0.html` và mở trực tiếp bằng trình duyệt. Tên tệp lấy phiên bản từ `package.json`.

CI kiểm tra giấy phép nhúng rồi sao chép đúng tệp đã qua kiểm thử ngoại tuyến. Có thể đối chiếu SHA-256 của tệp tải về với giá trị trong nhật ký bước **Package tested HTML with embedded licenses**. Các lần chạy cũ trước khi thêm bước tải lên không có tệp này.

## Các thao tác chính

- **Không gian** — Chọn tên hoặc chạm vật thể. Kéo để xoay, chụm hai ngón hoặc cuộn để thu phóng. Chọn Di chuyển, Xoay (độ) hoặc Tỉ lệ rồi nhập giá trị từng trục. Có thể đổi tên, màu, nhân bản, xóa, đặt lại hoặc hoàn tác đến 50 lần. Nút lá bật mức đồ họa tiết kiệm.
- **Tệp** — Tải hoặc mở cảnh JSON. Chọn **Lưu bản nháp** để giữ một cảnh trên trình duyệt. Mỗi lần lưu thay thế bản nháp cũ. Có thể hoàn tác sau khi mở bản nháp. Trong mục Mô hình và âm thanh, thử riêng một mô hình GLB hoặc tệp âm thanh cục bộ. Các tệp này không đi kèm cảnh JSON.
- **Dự án** — Duyệt bản chụp [Form997/HOLO-3D tại 4f4bdb6](https://github.com/Form997/HOLO-3D/tree/4f4bdb60368f5b2c410564404fdd53141ac8382e), chọn thư mục rồi nhấn **Vào thư mục**. Tìm kiếm gồm cả thư mục con. Nhập tên chủ kho/tên kho hoặc URL GitHub và bấm **Tải kho** để đọc dữ liệu công khai. Có thể chuyển nhánh, xem tệp, commit, vấn đề, pull request, bản phát hành và gói npm. Nhãn thời gian và mã commit phân biệt bản chụp với lần tải mới.
- **Tri thức** — Chọn đại lượng để so sánh tám hành tinh hoặc xem quan hệ giữa 35 đại lượng và đơn vị SI. Thử “Hành tinh nào lớn nhất?”, “Khối lượng Sao Hỏa” hay “Đơn vị đo lực là gì?”. Kết quả được tính từ hai bảng có liên kết nguồn. Tra cứu theo mẫu cục bộ chỉ trả lời các dạng được hỗ trợ.
- **Sun** — [Xem bản chiếu 0.1](docs/architecture/sun-projection.md) từ tệp cục bộ. HOLO chỉ đọc dữ liệu và không phát lệnh cho Sun.

Dùng Tab và Enter để thao tác không cần chuột. Ctrl/⌘ + Z hoàn tác trong xưởng, Ctrl/⌘ + Shift + Z làm lại. Esc đóng hướng dẫn hoặc thoát chế độ xem mở rộng.

## Kiểm thử và đóng gói

```sh
npm run typecheck
npm test
npm run build
npm run portable
npm audit
npm run preview
```

Bản web nằm ở `dist/`. Chạy build trước portable vì Vite dọn thư mục đích. Để kiểm tra Chromium, cài Python 3.11+ và Playwright trong môi trường ảo. Nếu máy đã có Google Chrome, có thể bỏ bước tải Chromium.

```sh
python -m pip install playwright==1.51.0
python -m playwright install chromium
python tests/sun_projection_browser.py
python tests/workspace_browser.py dist/portable/index.html
node scripts/notices.mjs dist/portable --check
```

## Kiến trúc và phạm vi

Dự án dùng React, TypeScript, Vite, React Three Fiber và Three.js. [Thiết kế](docs/architecture/overview.md) · [Bản đồ mô-đun](docs/architecture/module-map.md) · [Giới hạn và nguồn dữ liệu](docs/roadmap/workspaces.md) · [Quy trình Git](docs/engineering/git-workflow.md).

Ứng dụng hiển thị 3D trên màn hình. Chế độ kính VR là thử nghiệm. Chưa đánh giá tốc độ trên điện thoại cấu hình thấp hoặc xác minh bằng kính thật. Hologram quang học, nhận diện cử chỉ qua camera, chuyển ảnh thành mô hình, đồng bộ nhiều người và đăng nhập kho riêng còn ngoài phạm vi bản này.

## Lịch sử

- **2026-12-27 · 0.2** — Hai không gian Dự án và Tri thức, xưởng chỉnh cảnh, xem GLB và âm thanh, kiểm thử trình duyệt, đóng gói ngoại tuyến.
- **2026-12-27 · Sun 0.1** — Bản chiếu tệp chỉ đọc và phong cảnh tùy chọn.
- **2026-12-21 · G1–G2** — Khung ứng dụng, bộ quản lý cảnh, phép biến đổi và điều khiển camera.

Mã dự án dùng [Apache-2.0](LICENSE). Thông báo tác quyền thư viện được ghép vào HTML khi build. Dữ liệu và tệp bên ngoài giữ điều kiện của nguồn tương ứng.

## Bài thực hành bàn giao cảnh ngoại tuyến

1. Mở mục Không gian, chọn Lõi không gian và giảm tọa độ Y còn −0,25. Nhân bản một lần. Trong Tệp, chọn Lưu bản nháp.
2. Xóa vật thể vừa thêm rồi mở lại bản nháp. Phải thấy bốn vật thể. Nhấn hoàn tác để kiểm tra cảnh trước khi phục hồi.
3. Tải JSON và mở trên trình duyệt thứ hai. Đối chiếu tên vật thể, màu, vị trí, góc xoay và tỉ lệ. Ghi lại trình duyệt và kích thước màn hình khi báo sai lệch.
4. Thử mở tệp JSON lỗi. Cảnh hợp lệ gần nhất phải được giữ nguyên.

Bản nháp nằm trong bộ nhớ cục bộ của trình duyệt. Nếu trình duyệt chặn ghi, dùng Tải cảnh JSON. Để bàn giao, gửi kèm các tệp GLB, âm thanh và dữ liệu Sun cần thiết theo quyền sử dụng riêng. Bản nháp và JSON chỉ lưu vật thể trong trình dựng.
