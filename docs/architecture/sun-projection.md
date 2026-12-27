# Bản chiếu Sun (0.1) · phía HOLO

Đây là một **lớp hiển thị tùy chọn**, không sửa vòng đời, nhiệm vụ, trí nhớ hay quyền của Sun. HOLO không thực thi DCL, không phát lệnh và không kết nối tới Sun. Không phải mô hình sinh vật, ý thức, hoặc hologram quang học.

## Thử bằng tệp cục bộ

1. Mở HOLO bằng `npm run dev`.
2. Chọn **Sun · Phong cảnh**.
3. Chọn tệp JSON do Sun xuất (UTF-8, tối đa 8 KiB). Ví dụ kiểm thử tổng hợp sau đây chỉ mô tả định dạng; hash minh họa, không đại diện trace thực:

```json
{
  "format": "sun-projection/0.1",
  "source": "synthetic_environment",
  "entity": "Sun",
  "tick": 17,
  "stopped": false,
  "resting": false,
  "reserve": 44,
  "hydration": 67,
  "warmth": 50,
  "task_phase": "completed",
  "trace_sha256": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
}
```

Chọn góc nhìn toàn cảnh/sông/bệ chiếu hoặc xoay camera bằng chuột. Bản chiếu hợp lệ mới thay thế bản đang xem. Bỏ bản chiếu chỉ dọn giao diện; không gửi lệnh dừng hay reset Sun. Chuyển sang Spatial Core giữ demo thao tác cũ độc lập.

## Giao kèo

- Các trường phải đúng định dạng trên. `tick` là số nguyên an toàn không âm. `stopped`, `resting` là Boolean. `reserve`, `hydration` là số nguyên từ 0 đến 100; `warmth` có thể bằng null (chưa biết) hoặc số nguyên 0–100. Đây là giá trị mô phỏng, không phải thông số lâm sàng, nhiệt độ, cảm xúc thực.
- `task_phase`: `pending`, `working`, `waiting`, `paused`, `completed`, `stopped`, `timed_out`, `rejected`, `failed`. SHA-256 là chuỗi hex thường 64 ký tự do tệp khai báo; HOLO không có trace để xác thực digest hoặc xác nhận sự thật của tệp.
- Không nhập URL, mã, đường dẫn thực thi, tên tệp ghi ra, hoặc trường lệnh. Không lưu trữ/xuất/upload bản chiếu. Lỗi nhập không sửa trạng thái đang hiển thị.
- Hình học cảnh giới hạn 17 hình khối khi chưa có bản chiếu, 19 khi có. Màu biểu trưng phân biệt dừng/ nghỉ/ hoạt động; không tạo trạng thái khác và không chạy thời gian riêng. Cảnh hư cấu gồm bờ cỏ, dòng sông, cây, lối qua và bệ cố định; không dựa vào vị trí hay cảm biến thực. Asset hình học tự dựng bằng primitive của Three.js, không tải texture, ảnh hay nguồn ngoài.
- Bảng trạng thái dạng chữ độc lập với WebGL, truy cập bằng bàn phím/đọc màn hình. Màu không phải chỉ dấu duy nhất.

## Kiểm thử

`npm run typecheck`, `npm test`, `npm run build` kiểm tra ứng dụng. Test mới bao gồm giới hạn byte và UTF-8, sai schema, giá trị sai kiểu, unknown, hash không hợp lệ, từ chối trường lệnh/URL, trạng thái và bố cục hình học ổn định, registry không chia sẻ khả biến. Đây không phải đánh giá hệ quang học hay kiểm chứng sinh mạng.
