# DESIGN.md - Fuseflix Client Design System

## 1. Visual direction

Fuseflix là cổng xem phim dành cho khán giả. Giao diện cần tạo cảm giác điện ảnh, trẻ trung và dễ dùng trong phiên xem dài. Poster, backdrop và tên phim là nội dung dẫn mắt; neon dành cho CTA, focus và trạng thái có ý nghĩa.

- Hỗ trợ dark và light mode; dark cinema là hướng mặc định của các vùng xem phim.
- Giữ shell client gồm Header, navigation drawer, main content và Footer.
- Tránh glow dày, viền neon quanh mọi card, nền đen tuyệt đối, chữ phụ tương phản thấp.
- Không thay brand palette bằng output tổng quát từ design tools/skills.

## 2. Color and tokens

`src/index.css` `@theme` là nguồn token duy nhất. Màu raw trong component chỉ dùng tạm nếu token semantic chưa tồn tại và cần được chuẩn hóa khi lặp lại.

| Vai trò          | Dark                    | Light                   | Dùng cho                   |
| ---------------- | ----------------------- | ----------------------- | -------------------------- |
| Main background  | `#070913`               | `#F4F7FB`               | nền app                    |
| Card surface     | `#0d1224`               | `#ffffff`               | card/panel/modal           |
| Hover surface    | `#141c38`               | slate nhạt              | hover/focus nền            |
| Border           | `#162038`               | `#e2e8f0`               | divider/outline            |
| Primary accent   | `#00F0FF`               | `#00A6FF`               | CTA/link/focus             |
| Secondary accent | `#00A6FF`               | blue đậm đủ contrast    | link/metadata tương tác    |
| VIP              | `#9D00FF`               | violet tương phản       | VIP                        |
| Favorite/hot     | `#E100FF`               | magenta đậm đủ contrast | favorite/hot               |
| Rating/4K        | `#FFEE00`               | amber đậm đủ contrast   | rating/quality             |
| Semantic         | emerald/amber/rose/cyan | cùng nghĩa, đủ contrast | success/warning/error/info |

Trạng thái luôn có text/icon; không truyền đạt chỉ bằng màu. Chữ thường phải đạt contrast tối thiểu 4.5:1.

## 3. Typography and hierarchy

- Font: Plus Jakarta Sans theo `src/index.css`.
- Hero title: 36–60px desktop, 24–36px mobile; một H1 chính trên mỗi page.
- Page heading: 24–32px; section heading: 20–24px.
- Body: 14–16px, line-height dễ đọc; metadata 12–14px, không dùng cỡ quá nhỏ cho nội dung/hành động.
- Nội dung phim ưu tiên title, synopsis ngắn, metadata đủ để ra quyết định xem; tránh title lặp ở cùng một vùng hiển thị.

## 4. Component patterns

- **Movie cards:** poster có aspect ratio cố định, lazy-load khi ngoài viewport, alt mô tả phim; hover nhẹ, không làm xô lưới.
- **Hero/carousel:** backdrop có overlay đảm bảo title readable; title và synopsis cùng `activeMovie`; visible previous/next/pause controls, aria labels, keyboard; dừng khi focus/hover và tôn trọng reduced motion.
- **Buttons:** primary cho hành động chính; secondary cho điều hướng phụ; destructive cho thao tác xóa. Luôn có hover, active, disabled và `focus-visible`.
- **Dialogs:** có tiêu đề, close/cancel rõ, focus không lọt ra sau overlay; Escape đóng khi an toàn.
- **Feedback:** loading skeleton giữ layout; empty state nói rõ chưa có dữ liệu; error state có retry khi retry được; success không thay thế dữ liệu xác nhận từ backend.
- **Forms:** label hiển thị, hint rõ, validation gần field, giữ input sau lỗi; trạng thái pending trên đúng action.
- **Icons:** `lucide-react`; icon-only control có accessible name.

## 5. Layout and navigation

- Mobile `<640px`: một cột, drawer cho nav, player rộng đủ viewport, CTA/chạm ≥44px.
- Tablet `640–1023px`: poster 2–3 cột, player 16:9, controls không phụ thuộc hover.
- Laptop `1024–1279px`: shell/nav đầy đủ; watch player và episode panel theo hai cột khi đủ chỗ.
- Desktop `≥1280px`: tận dụng không gian cho cinema mode và grid 5–6 cột.
- Không khóa zoom; không tạo horizontal overflow toàn trang; vùng bảng/rail chỉ scroll cục bộ khi cần.
- Giữ deep link, browser back và query URL cho search/filter/page; protected action mở auth dialog với return target nếu có.

## 6. Motion and media

- Motion phải giải thích trạng thái/hướng chuyển, thường 150–300ms; không animate layout dimensions nặng.
- `prefers-reduced-motion`: giảm/tắt auto-advance và reveal animation; không ép chuyển cảnh.
- Không autoplay audio; trailer nền muted và có nút điều khiển rõ.
- Ảnh khai báo aspect ratio/kích thước để hạn chế CLS; có fallback khi URL ảnh lỗi.
- Player luôn có control keyboard/touch, loading/error state và không che focus.

## 7. Accessibility and interaction

- Focus ring hiển thị rõ trên nền dark/light; tab order khớp thứ tự đọc.
- Button/link thật cho thao tác, không dùng div clickable nếu không cần.
- Touch target mục tiêu ≥44×44px, cách nhau tối thiểu 8px.
- Form labels dùng label thật; lỗi có text, không chỉ đổi border màu.
- Carousel có nút pause/previous/next; không tự chạy khi reduced motion hoặc đang focus.
- Toast không được là nơi duy nhất chứa lỗi form; không che player hoặc focused control.

## 8. Data integrity

- Không render mock/fallback cast, comments, rating, favorite, history hay viewing progress như dữ liệu thật.
- Không bịa quyền lợi VIP; chỉ trình bày capability có backend trả và client thực thi.
- Loading, empty, unavailable và error là bốn trạng thái khác nhau.
- API error mapping theo `API_ERRORS.md`; raw message/code không hiển thị trực tiếp.

## 9. Completion checklist

- Đã dùng shared UI trước khi tạo component trùng hành vi.
- Đã kiểm tra responsive 4 breakpoint và cả dark/light mode.
- Keyboard, focus-visible, aria labels, reduced motion và touch target hoạt động.
- Ảnh giữ ratio; loading/error/empty có thiết kế riêng.
- Nội dung chỉ lấy từ API thật hoặc được gắn nhãn rõ là static copy.
