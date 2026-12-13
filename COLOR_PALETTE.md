# BẢNG MÀU DỰ ÁN WEB CLIENT (COLOR PALETTE & DESIGN SYSTEM)

### Hệ thống Xem Phim Streaming (Hệ màu Cyberpunk GenZ Cinema)

Tài liệu này tổng hợp toàn bộ bảng màu chuẩn hóa Cyberpunk GenZ cho **Web Xem Phim dành cho Người dùng cuối (frontend-pj4)**, bao gồm các biến CSS Design Tokens (Tailwind CSS v4), bảng màu bề mặt, điểm nhấn, trạng thái, quy chuẩn Typography, Nút bấm và Thư viện Thông báo SweetAlert2.

> **Nguồn chuẩn duy nhất:** `src/index.css`. Khi tài liệu và code lệch nhau, `src/index.css` là nguồn đúng; mọi thay đổi màu phải cập nhật đồng thời cả `src/index.css` và file này.

---

## 1. Triết Lý Thiết Kế & Bảng Màu Cyberpunk Đặc Trưng

- **Nguyên tắc:** Giao diện hài hòa, thân thiện, dễ nhìn, không quá tối và không quá sáng. Giữ chiều sâu phân tầng, tránh đen tuyệt đối và trắng toát gây mỏi mắt khi xem phim ban đêm.
- **Bảng 6 màu hạt nhân chuẩn hóa**:
  - **`#070913` (Nền tối Cyberpunk)**: Nền than đêm sâu thẳm, giữ độ sâu phân tầng, không dùng đen tuyền `#000000`.
  - **`#00F0FF` (Neon Cyan)**: Màu điểm nhấn công nghệ chủ đạo, dùng cho nút hành động nổi bật, thanh tiến trình HLS, viền phát sáng active.
  - **`#00A6FF` (Neon Blue)**: Màu phụ trợ chuyển tiếp, dùng cho icon điều hướng, trạng thái hover.
  - **`#9D00FF` (Ultra Violet)**: Huy hiệu VIP, nền card doanh thu/membership, viền rạp chiếu phim.
  - **`#E100FF` (Vibrant Magenta)**: Nút Yêu thích (Favorites), badge phim Hot / Thịnh hành.
  - **`#FFEE00` (Cyber Yellow)**: Huy hiệu 4K Ultra HD, nhãn xếp hạng tuổi, điểm sao đánh giá.

---

## 2. Bảng Màu Bề Mặt & Chữ (Surface & Typography Colors)

| Thành phần UI                      | Mã Hex / Giá trị                   | Token / Class Tailwind                             |
| :--------------------------------- | :--------------------------------- | :------------------------------------------------- |
| **Nền chính (Background)**         | `#070913`                          | `bg-[#070913]` / `--color-surface-bg`              |
| **Bề mặt Thẻ / Panel (Card)**      | `#0d1224`                          | `bg-[#0d1224]` / `--color-surface-card`            |
| **Bề mặt Thẻ khi Hover**           | `#141c38`                          | `bg-[#141c38]` / `--color-surface-card-hover`      |
| **Đường viền (Border)**            | `#162038`                          | `border-[#162038]` / `--color-surface-border`      |
| **Viền Glow / Focus**              | `rgba(0, 240, 255, 0.35)`          | `--color-surface-glow` / `shadow-glow-cyan`        |
| **Tiêu đề phim / Khối chính**      | `#f1f5f9` (`text-slate-100`)       | `text-slate-100`                                   |
| **Nội dung mô tả / Đánh giá**      | `#cbd5e1` (`text-slate-300`)       | `text-slate-300`                                   |
| **Metadata (Năm, Quốc gia...)**    | `#94a3b8` (`text-slate-400`)       | `text-slate-400`                                   |
| **Ghi chú / Disabled / Subtitle**  | `#64748b` (`text-slate-500`)       | `text-slate-500` / `text-slate-600`                |

---

## 3. Màu Sắc Điểm Nhấn & Trạng Thái (Accents & Status Colors)

| Trạng thái / Ý nghĩa             | Mã Hex    | Class Tailwind / Token                                  | Ứng dụng                                    |
| :------------------------------- | :-------- | :------------------------------------------------------ | :------------------------------------------ |
| **Hành động chính (Primary)**    | `#00F0FF` | `bg-[#00F0FF] hover:bg-[#00A6FF] text-[#070913]`        | Xem ngay, nút chính, tiến trình phát        |
| **Phụ trợ (Secondary)**          | `#00A6FF` | `--color-brand-secondary`                               | Icon điều hướng, hover                      |
| **VIP / Membership**             | `#9D00FF` | `bg-[#9D00FF] text-white` / `--color-brand-accent`      | Huy hiệu VIP, gói membership                |
| **Hot / Thịnh hành / Yêu thích** | `#E100FF` | `bg-[#E100FF] text-white` / `--color-brand-hot`         | Badge Hot, tim yêu thích                    |
| **4K / Điểm sao**                | `#FFEE00` | `bg-[#FFEE00] text-[#070913]` / `--color-brand-gold`    | Huy hiệu 4K Ultra HD, đánh giá sao          |
| **Thành công (Success)**         | `#10b981` | `text-emerald-400`                                      | Đang phát, lưu thành công                   |
| **Lỗi / Hủy (Danger)**           | `#f43f5e` | `text-rose-500` / `bg-rose-500`                         | Lỗi, hủy thao tác                           |
| **Cảnh báo (Warning)**           | `#fbbf24` | `text-amber-400`                                        | Cảnh báo, nhắc nhở                         |
| **Thông tin (Info)**             | `#22d3ee` | `text-cyan-400`                                         | Thông báo hệ thống                          |

---

## 4. Quy Chuẩn Nút Bấm (Button System)

### 4.1. Nút Chính (`variant="primary"`)

- Nền Neon Cyan, chữ tối để tương phản mạnh, hover chuyển Neon Blue.
- Mã Tailwind:
  ```tsx
  className =
    "bg-[#00F0FF] hover:bg-[#00A6FF] text-[#070913] font-bold px-5 py-2.5 rounded-xl shadow-glow-cyan active:scale-[0.98] transition-all";
  ```

### 4.2. Nút Thứ Cấp / Hủy (`variant="secondary"`)

- `bg-[#141c38] hover:bg-[#162038] text-slate-200 border border-[#162038]`

### 4.3. Nút Nguy Hiểm (`variant="danger"`)

- `bg-rose-500 hover:bg-rose-400 text-white font-bold`

### 4.4. Huy hiệu (Badge)

- VIP: `bg-[#9D00FF] text-white font-bold`
- Hot / Thịnh hành: `bg-[#E100FF] text-white font-bold`
- 4K / Điểm sao: `bg-[#FFEE00] text-[#070913] font-bold`
- Nhãn dạng chữ: `text-xs uppercase tracking-wider font-bold`

---

## 5. Quy Chuẩn Typography

- **Font Family chính thức**: **`Plus Jakarta Sans`**, fallback `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`.
- **Thang cỡ chữ chuẩn**:

| Phân cấp UI              | Class Tailwind                     | Weight       |
| :----------------------- | :--------------------------------- | :----------- |
| Hero Display Title       | `text-4xl md:text-5xl lg:text-6xl`  | `font-extrabold` |
| Movie Title / Page H1    | `text-2xl md:text-3xl`             | `font-bold`  |
| Section Heading (H2)     | `text-xl md:text-2xl`              | `font-bold`  |
| Movie Card Title         | `text-base md:text-lg`             | `font-semibold` |
| Body & Synopsis          | `text-sm md:text-base`             | `font-normal` |
| Episode & Action Button  | `text-sm`                          | `font-semibold` |
| Metadata & Subtext       | `text-xs md:text-sm`               | `font-medium` |
| Badges & Tags            | `text-xs uppercase tracking-wider` | `font-bold`  |

---

## 6. Hiệu Ứng Phát Sáng (Glow Effects)

Các class tiện ích định nghĩa trong `src/index.css`:

```css
.text-glow-cyan {
  text-shadow: 0 0 12px rgba(0, 240, 255, 0.6);
}
.text-glow-magenta {
  text-shadow: 0 0 12px rgba(225, 0, 255, 0.6);
}
.shadow-glow-cyan {
  box-shadow: 0 0 20px rgba(0, 240, 255, 0.35);
}
.shadow-glow-magenta {
  box-shadow: 0 0 20px rgba(225, 0, 255, 0.35);
}
.shadow-glow-violet {
  box-shadow: 0 0 20px rgba(157, 0, 255, 0.35);
}
```

---

## 7. Thư Viện Thông Báo Alert / Toast (`sweetalert2`)

Web Client dùng **SweetAlert2** bọc qua helper `src/utils/alert.ts` (không dùng giao diện trắng mặc định gây chói mắt):

- **Toast góc màn hình:** nền `#131c2e`, chữ `#f1f5f9`, thanh tiến trình `bg-cyan-500`.
- **Confirm Dialog trung tâm:** nền `#131c2e`, chữ `#f1f5f9`, nút xác nhận `bg-cyan-500 hover:bg-cyan-400 text-slate-950`, nút hủy `bg-slate-700/80 text-slate-200`.
- Icon màu: thành công `#10b981`, lỗi `#f43f5e`, thông tin `#06b6d4`, cảnh báo `#f59e0b`.

---

## 8. Cấu Hình Design Tokens Tailwind CSS v4 (`src/index.css`)

```css
@import "tailwindcss";

@custom-variant dark (&:where(.dark, .dark *));

@theme {
  /* Font Family điện ảnh cao cấp */
  --font-sans: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;

  /* Bảng màu Cyberpunk Chuẩn Hóa */
  --color-cyber-bg: #070913;
  --color-neon-cyan: #00f0ff;
  --color-neon-blue: #00a6ff;
  --color-ultra-violet: #9d00ff;
  --color-vibrant-magenta: #e100ff;
  --color-cyber-yellow: #ffee00;

  /* Hệ màu Bề mặt & Khung chứa */
  --color-surface-bg: #070913;
  --color-surface-card: #0d1224;
  --color-surface-card-hover: #141c38;
  --color-surface-border: #162038;
  --color-surface-glow: rgba(0, 240, 255, 0.35);

  /* Điểm nhấn & Tương tác */
  --color-brand-primary: #00f0ff;
  --color-brand-secondary: #00a6ff;
  --color-brand-accent: #9d00ff;
  --color-brand-hot: #e100ff;
  --color-brand-gold: #ffee00;
}
```

---

**Version:** 1.0
**Cập nhật lần cuối:** 2026-12-06
