# AGENTS_HISTORY.md - Lịch sử Thay đổi (Web Client)

> **Mục đích:** Ghi lại lịch sử thay đổi do AI/người thực hiện cho cổng Web Xem Phim (frontend-pj4).

**Format:** Ngày mới nhất → cũ nhất. Mỗi entry theo mẫu:

```markdown
### YYYY-MM-DD - vX.Y - Tiêu đề ngắn gọn

**Thực hiện:** 1-2 câu mô tả mục tiêu.

**File thay đổi:** N files (liệt kê hoặc tóm tắt).

#### Chi tiết thay đổi:

1. **Nhóm thay đổi 1:** mô tả + đường dẫn file.
2. **Nhóm thay đổi 2:** ...
```

---

### 2026-12-26 - v1.1 - Sửa Hero slider và tải bảng giá VIP

**Thực hiện:** Khôi phục tiêu đề hero desktop sau khi xác nhận việc xóa H1 là sai; sửa service bảng giá để đọc kết quả phân trang theo envelope API backend. Trang VIP hiển thị lỗi tải riêng, có thao tác thử lại.

**File thay đổi:** 4 files.

#### Chi tiết thay đổi:

1. **Hero:** Giữ lại H1 desktop để hiển thị tên phim; dùng `activeMovie.id` làm key cho phần tử tiêu đề.
2. **Membership API:** Đọc danh sách gói từ cả mảng trực tiếp và cấu trúc phân trang `items`/`data`; gửi page bắt đầu từ 1 theo contract backend.
3. **VIP error state:** Phân biệt lỗi tải API với danh sách gói rỗng, bổ sung nút thử lại.
4. **Verification:** `npm.cmd run build` thành công.

### 2026-12-26 - v1.2 - Đối chiếu backlog API và UI client

**Thực hiện:** Đối chiếu service/page hiện có với public/user controller backend và cập nhật plan thành backlog triển khai theo ưu tiên P0/P1/P2. Áp dụng hướng dẫn UI/UX Pro Max về accessibility, responsive, feedback và reduced motion, giữ nguyên palette Fuseflix.

**File thay đổi:** 1 file (`plan/plan_client_api_ux_21_12_2026.md`).

#### Chi tiết thay đổi:

1. Phân loại API đã gọi, UI còn local/mock và contract pagination/session lệch.
2. Chia hạng mục còn thiếu thành task dọc theo movie, playback, favorites/history, interaction, VIP/account và notification.
3. Thêm thứ tự phụ thuộc, acceptance, UI/UX deliverables và verification scope.

### 2026-12-06 - v1.0 - Chuẩn hóa Tài liệu Lịch sử, Plan & Bảng màu Cyberpunk GenZ

**Thực hiện:** Bổ sung quy tắc theo dõi tiến độ bằng tài liệu (`AGENTS_HISTORY.md`, `plan/`) và tạo `COLOR_PALETTE.md` chuẩn hóa bảng màu Cyberpunk GenZ lấy `src/index.css` làm nguồn chuẩn duy nhất.

**File thay đổi:** 4 files (1 sửa, 3 tạo mới).

#### Chi tiết thay đổi:

1. **Quy tắc tài liệu trong `AGENTS.md`:** Thêm mục 27 "Quy tắc Tài liệu Lịch sử & Plan theo dõi tiến độ", cập nhật mục lục và checklist tự kiểm tra (bắt buộc cập nhật `AGENTS_HISTORY.md` + file `plan/` sau khi code xong).
2. **Đồng bộ bảng màu `AGENTS.md`:** Sửa mục 4 (`@theme`) và mục 5 (UI/UX) từ hệ Dark Slate cũ sang hệ Cyberpunk GenZ thực tế trong `src/index.css`; tham chiếu `COLOR_PALETTE.md`.
3. **Tạo `COLOR_PALETTE.md`:** Tổng hợp token màu, bề mặt, điểm nhấn, trạng thái, nút bấm và typography của Web Client.
4. **Tạo `plan/PLAN_TEMPLATE.md`:** Template kế hoạch triển khai feature dành riêng cho frontend.
