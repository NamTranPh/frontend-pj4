# Home Movie Rails Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Nâng cấp “Đang xem”, các dãy phim trang chủ và thêm Top 10 phim lẻ bằng dữ liệu API thật.

**Architecture:** Backend bổ sung metadata phim vào response lịch sử đã join theo lô. Frontend dùng card poster riêng cho “Đang xem”, một rail cuộn dùng chung và portal preview cho các dãy phim; Top 10 dùng featured API `type=SINGLE` và tái sử dụng logic xếp hạng.

**Tech Stack:** Spring Boot 3, Java, React 19, TypeScript, Tailwind CSS v4, React Router 7, native fetch, lucide-react.

**Spec:** `docs/superpowers/specs/2026-12-30-home-movie-rails-design.md`

## Global Constraints

- Tuân thủ `DESIGN.md`, `AGENTS.md` hai dự án; dùng dark/light và tiếng Việt.
- Màu: progress `#9D00FF`→`#E100FF`; rating `#FFEE00` dark/amber đậm light; CTA cyan `#00F0FF` dark/`#00A6FF` light; không thay palette theo ảnh tham chiếu. Dùng token sẵn có khi tương ứng.
- Panel nổi không có glow dày, không lồng button vào Link; focus rõ, target tối thiểu 44×44px; transition 150–300ms và reduced motion.
- Không mock dữ liệu phim, không gọi thêm một request cho mỗi mục “Đang xem”.
- Mobile chỉ vuốt rail; hover preview chỉ desktop có con trỏ, keyboard dùng focus.
- Bốn dải CSS viewport: mobile <640px, tablet 640–1023px, laptop 1024–1535px, PC ≥1536px chỉ quyết định khi nào đổi cấu trúc. Ở desktop 22″/27″ phải giữ sáu slot card; card, ảnh 2:3, padding, chữ và gap co giãn theo bề rộng rail, chỉ giảm số slot khi chạm ngưỡng tối thiểu. Home/Header/Footer cùng trục container, tối đa khoảng 1920px trên PC.
- Bảo toàn thay đổi working tree hiện có; commit theo từng task sau khi xem diff của đúng file.

## Review Focus

- `progress` null, NaN, âm, trên 100: thanh tiến độ luôn nằm trong 0–100.
- Ảnh poster/backdrop trống hoặc hỏng: card giữ kích thước và có fallback.
- Rail vừa đủ màn hình: không hiện nút mũi tên vô dụng.
- Hover card đầu/cuối rail: panel không tràn hoặc bị cắt; mô tả cuộn riêng.
- Đăng xuất, chuyển route hoặc đổi kích thước: panel và dữ liệu cá nhân không giữ trạng thái cũ.
- `rating=0`/thiếu, ảnh backdrop thiếu: không hiển thị điểm giả hoặc ảnh lỗi trong panel.
- Viewport trung gian/zoom: ở 1920 và 2560 CSS px đều bố trí sáu slot nhưng card 1920 nhỏ hơn card 2560; 3 phim trên màn rộng căn giữa trong ba slot, không phóng poster quá lớn.

---

## Bản đồ file

- Backend `application/dto/history/WatchHistoryResult.java`: hợp đồng response.
- Backend `application/query/history/ListWatchHistoryQueryHandler.java`: lấy metadata từ `Movie` đã nạp theo lô.
- Client `modules/history/types/history.types.ts`: kiểu response lịch sử khớp backend.
- Client `modules/home/components/ContinueWatchingRow.tsx`: card poster và progress.
- Client `modules/home/components/MovieSlider.tsx`: rail, drag, mũi tên và vị trí preview.
- Client `modules/home/components/MovieHoverPreview.tsx`: nội dung panel nổi, portal và hành động.
- Client `modules/movies/components/MovieCard.tsx`: poster thường, badge, nhãn mới; không đổi các trang ngoài home ngoài chủ đích.
- Client `modules/home/components/TopMoviesRail.tsx`: card xếp hạng tái dùng trên home.
- Client `modules/home/pages/HomePage.tsx`: fetch và ghép các vùng.
- Client `components/layout/Header.tsx`, `components/layout/Footer.tsx`: cùng trục container và cấu trúc tự thích nghi theo độ rộng.
- Client `src/index.css`: token/container utility chung nếu chưa có; không tạo hai trục container khác nhau.
- Client `modules/watch/components/TrendingMoviesSidebar.tsx`: tách bảng màu/hàm hạng dùng chung nếu cần, giữ giao diện watch.

### Task 1: Metadata và tiến độ “Đang xem”

**Interfaces:**
- Consumes: `movieRepository.findByIds(...)` trong `ListWatchHistoryQueryHandler`.
- Produces: `WatchHistoryResult` có thêm `Boolean isPremium`, `BigDecimal rating`, `LocalDateTime movieCreatedAt`; client `WatchHistoryDto` nhận cùng tên trường.

- [ ] **Step 1:** Thêm test query handler cho một phim VIP và một phim thường; assert metadata lấy từ Movie cùng lô, progress giữ nguyên, không truy vấn theo từng dòng.
- [ ] **Step 2:** Chạy test mới và xác nhận fail do ba trường chưa tồn tại.
- [ ] **Step 3:** Mở rộng record, hàm `toResult` và kiểu TS; bỏ `backdropUrl` khỏi `WatchHistoryDto` vì backend không trả.
- [ ] **Step 4:** Chạy test query handler; mong đợi pass và response có ba trường mới.
- [ ] **Step 5:** Commit `feat: expose movie badges in watch history` nếu working tree cho phép tách commit sạch.

### Task 2: Card “Đang xem”

**Interfaces:**
- Consumes: `WatchHistoryDto` của Task 1.
- Produces: `ContinueWatchingRow({ items }: { items: WatchHistoryDto[] })`; helper `clampProgress(value: number | null | undefined): number`, `isNewMovie(createdAt?: string | null, now?: Date): boolean`.

- [ ] **Step 1:** Kiểm tra `progress` biên 0/100/null/âm/trên 100 và ngày tạo đúng bảy ngày; kiểm tra phim thiếu ảnh dùng fallback.
- [ ] **Step 2:** Render poster tỷ lệ ngang trong khung bo góc; tên phim ở ngoài; thanh `#9D00FF`→`#E100FF` ở đáy ảnh; VIP/điểm hợp lệ cùng hàng; nhãn “Mới” trong bảy ngày. Kích thước card co theo rail 4 dải thiết bị, có min/max và căn giữa cụm khi ít phim. Link dùng `routeTo.watch`; tiến độ có nhãn truy cập.
- [ ] **Step 3:** Thay block inline trong `HomePage` bằng `ContinueWatchingRow`; xác nhận không có viền bao cả card và các badge không che tên.
- [ ] **Step 4:** Commit thay đổi task sau khi review diff.

### Task 3: Rail tương tác và panel nổi

**Interfaces:**
- Consumes: `Movie[]` hiện có từ featured.
- Produces: `MovieHoverPreview({ movie, anchorRect, onClose }: ...)` trong portal; `MovieSlider` giữ props hiện tại.

- [ ] **Step 1:** Kiểm tra rail không overflow thì ẩn nút, overflow thì cập nhật nút đầu/cuối; kéo chuột không mở link ngoài ý muốn; bàn phím vẫn cuộn được.
- [ ] **Step 2:** Đổi width card cố định sang sáu slot co giãn ở desktop: `(railWidth - totalGap) / 6`; ảnh giữ `aspect-ratio: 2/3`, padding/chữ/gap dùng giá trị fluid phù hợp. Chỉ giảm số slot khi card dưới ngưỡng đọc/chạm; khi ít phim thì căn giữa cụm nhưng giữ width theo slot.
- [ ] **Step 3:** Thêm kéo ngang bằng pointer cho rail, giữ vuốt native trên touch; đặt nút 44×44px ở mép rail và chỉ hiện từ breakpoint desktop khi cuộn được, disabled ở đầu/cuối.
- [ ] **Step 4:** Kiểm tra panel ở card đầu/cuối né biên; chuyển focus từ card sang panel vẫn mở, ra ngoài/Escape/scroll/resize/route thì đóng; description dài cuộn bên trong panel.
- [ ] **Step 5:** Tạo `MovieHoverPreview` bằng portal và nội dung API thật: ảnh backdrop (poster fallback), CTA xem, lưu xem sau qua service/cache hiện có, chia sẻ Web Share hoặc copy URL, tên, rating hợp lệ, metadata, description. Không có trường thì ẩn; không lồng button trong Link. Cân nhắc tách hành động favorite từ `MovieCard` thành hook nhỏ nếu cần tái dùng.
- [ ] **Step 6:** Gắn hover/focus preview với card trong `MovieSlider`; giữ card thường điều hướng tới chi tiết khi bấm, panel không xuất hiện trên touch.
- [ ] **Step 7:** Kiểm tra dark/light, reduced motion, keyboard, card mép trái/phải và route navigation; commit task.

### Task 4: Poster và nhãn của danh sách phim

**Interfaces:**
- Consumes: `Movie.createdAt`, `Movie.isVip`, `Movie.rating`.
- Produces: poster card hiển thị rating/VIP cùng hàng và “Mới” nếu tạo trong bảy ngày, dùng chung helper Task 2.

- [ ] **Step 1:** Kiểm tra ngày thiếu/sai không gắn “Mới”; VIP và rating có thể cùng hiện khi đủ dữ liệu; rating bằng 0 không giả thành điểm đã đánh giá.
- [ ] **Step 2:** Chỉnh `MovieCard` để ảnh poster và tên phim rõ khi chưa hover, badge nằm trong ảnh; các dãy home dùng cùng card, không thêm metadata giả.
- [ ] **Step 3:** Xem ảnh lỗi và hai theme; commit task.

### Task 5: Top 10 phim lẻ nổi bật

**Interfaces:**
- Consumes: `movieService.getFeaturedMovies({ hero: 1, trending: 10, topRated: 1, type: 'SINGLE' })`.
- Produces: `TopMoviesRail({ movies, title }: { movies: Movie[]; title: string })` sau mục “Đánh giá cao nhất”.

- [ ] **Step 1:** Kiểm tra request có `type=SINGLE`, danh sách empty/error không tạo card giả, hạng 1–10 theo thứ tự API.
- [ ] **Step 2:** Tái dùng palette hạng đỏ/cam/vàng/xanh lá/tím của `TrendingMoviesSidebar` theo `index % 5`, card poster dọc với số hạng lớn, phủ màu và tên phim trên nền đọc được; rail cuộn tương tự Task 3.
- [ ] **Step 3:** Fetch riêng trên home với loading/error/retry gọn; không chặn hero và các dãy khác nếu request này lỗi.
- [ ] **Step 4:** Kiểm tra layout mobile/tablet/desktop, dark/light; commit task.

### Task 6: Trục container và bố cục Header/Footer

**Files:** `src/index.css`, `src/components/layout/Header.tsx`, `src/components/layout/Footer.tsx`, `src/modules/home/pages/HomePage.tsx`, `src/modules/home/components/HeroCinematicOpening.tsx`.

**Interfaces:** Cung cấp một utility/container token chung để Header, Footer và các section Home căn cùng trục; không đổi route hoặc logic auth/search.

- [ ] **Step 1:** Kiểm tra ở 375/768/1024/1280/1536/1920/2560 CSS px: cùng lề trục, không chồng logo/nav/search/actions, footer không bó cột; xác nhận lỗi hiện tại tại viewport rộng và trung gian.
- [ ] **Step 2:** Định nghĩa trục container chung với gutter 16–48px, max-width khoảng 1920px; áp dụng cho Header, Footer, Home, phần nội dung Hero. Nền Hero vẫn full viewport.
- [ ] **Step 3:** Để search co giãn theo chỗ trống và chuyển nav sang drawer khi không đủ chỗ; giữ touch target ≥44px. Footer dùng 1/2/tối đa 4 cột theo chiều rộng khả dụng, link dài không tràn.
- [ ] **Step 4:** Rà lại 7 viewport và zoom, hai theme; commit task sau khi review diff.

### Task 7: Rà soát tích hợp

- [ ] **Step 1:** Chạy các bài kiểm tra liên quan và `npm.cmd run build`; chạy backend test liên quan lịch sử.
- [ ] **Step 2:** Kiểm tra trên trình duyệt bằng dữ liệu backend thật tại 375/768/1024/1280/1536/1920/2560 CSS px và hai theme: tiến độ, badge, panel hover/focus, cuộn mô tả, drag, arrows, Top 10; không có overflow ngang body.
- [ ] **Step 3:** Rà `git diff --check`, trạng thái working tree và ghi rõ giới hạn do dữ liệu API thiếu nếu có.

