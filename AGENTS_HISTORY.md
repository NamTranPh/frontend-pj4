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

### 2026-12-06 - v1.0 - Chuẩn hóa Tài liệu Lịch sử, Plan & Bảng màu Cyberpunk GenZ

**Thực hiện:** Bổ sung quy tắc theo dõi tiến độ bằng tài liệu (`AGENTS_HISTORY.md`, `plan/`) và tạo `COLOR_PALETTE.md` chuẩn hóa bảng màu Cyberpunk GenZ lấy `src/index.css` làm nguồn chuẩn duy nhất.

**File thay đổi:** 4 files (1 sửa, 3 tạo mới).

#### Chi tiết thay đổi:

1. **Quy tắc tài liệu trong `AGENTS.md`:** Thêm mục 27 "Quy tắc Tài liệu Lịch sử & Plan theo dõi tiến độ", cập nhật mục lục và checklist tự kiểm tra (bắt buộc cập nhật `AGENTS_HISTORY.md` + file `plan/` sau khi code xong).
2. **Đồng bộ bảng màu `AGENTS.md`:** Sửa mục 4 (`@theme`) và mục 5 (UI/UX) từ hệ Dark Slate cũ sang hệ Cyberpunk GenZ thực tế trong `src/index.css`; tham chiếu `COLOR_PALETTE.md`.
3. **Tạo `COLOR_PALETTE.md`:** Tổng hợp token màu, bề mặt, điểm nhấn, trạng thái, nút bấm và typography của Web Client.
4. **Tạo `plan/PLAN_TEMPLATE.md`:** Template kế hoạch triển khai feature dành riêng cho frontend.
