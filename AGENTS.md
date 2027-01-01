# AGENTS.md - Web Client Movie Streaming Rulebook (React 19 & Tailwind CSS v4)

## Mục lục

1. [Phạm vi & Ngăn xếp Công nghệ (Tech Stack)](#1-phạm-vi--ngăn-xếp-công-nghệ-tech-stack)
2. [Kiến trúc thư mục Module-based](#2-kiến-trúc-thư-mục-module-based)
3. [Quy chuẩn React 19](#3-quy-chuẩn-react-19)
4. [Quy chuẩn Tailwind CSS v4](#4-quy-chuẩn-tailwind-css-v4)
5. [Thiết kế UI/UX & Hệ màu Cyberpunk GenZ Cinema](#5-thiết-kế-uiux--hệ-màu-cyberpunk-genz-cinema)
6. [Bố cục & Trải nghiệm Trang Xem Phim (Watch Page Layout)](#6-bố-cục--trải-nghiệm-trang-xem-phim-watch-page-layout)
7. [Trình phát Video Hiện đại (Vidstack Player & HLS Streaming)](#7-trình-phát-video-hiện-đại-vidstack-player--hls-streaming)
8. [Quản lý Lịch sử xem & Tiếp tục xem (Continue Watching)](#8-quản-lý-lịch-sử-xem--tiếp-tục-xem-continue-watching)
9. [Phim Yêu thích & Tương tác Người dùng](#9-phim-yêu-thích--tương-tác-người-dùng)
10. [Gói Membership VIP & Thanh toán VietQR PayOS](#10-gói-membership-vip--thanh-toán-vietqr-payos)
11. [Quy tắc Kiểm tra và Tái sử dụng Component (DRY)](#11-quy-tắc-kiểm-tra-và-tái-sử-dụng-component-dry)
12. [Tiêu chuẩn các UI Primitives dùng chung](#12-tiêu-chuẩn-các-ui-primitives-dùng-chung)
13. [Quản lý Form & Validation](#13-quản-lý-form--validation)
14. [Quản lý State, Debounce Tìm kiếm & Đồng bộ URL (useSearchParams)](#14-quản-lý-state-debounce-tìm-kiếm--đồng-bộ-url-usesearchparams)
15. [Điều hướng & Bảo vệ Route (React Router v7)](#15-điều-hướng--bảo-vệ-route-react-router-v7)
16. [HTTP Client & Kết nối Mạng (Native Fetch - CẤM AXIOS)](#16-http-client--kết-nối-mạng-native-fetch---cấm-axios)
17. [Khớp nối Contract API Backend Spring Boot (ApiResponseDto)](#17-khớp-nối-contract-api-backend-spring-boot-apiresponsedto)
18. [Quản lý Biến môi trường & Cấu hình (Environment Config)](#18-quản-lý-biến-môi-trường--cấu-hình-environment-config)
19. [Quy chuẩn TypeScript & Kiểu dữ liệu](#19-quy-chuẩn-typescript--kiểu-dữ-liệu)
20. [Tối ưu Hiệu năng, Dọn dẹp Tài nguyên & AbortController](#20-tối-ưu-hiệu-năng-dọn-dẹp-tài-nguyên--abortcontroller)
21. [Xử lý Lỗi, Hộp thoại Cảnh báo & Thông báo SweetAlert2 (Cinema Dark Slate)](#21-xử-lý-lỗi-hộp-thoại-cảnh-báo--thông-báo-sweetalert2-cinema-dark-slate)
22. [Quy tắc Đặt tên (Naming Conventions)](#22-quy-tắc-đặt-tên-naming-conventions)
23. [CẤM TUYỆT ĐỐI TRONG WEB CLIENT](#23-cấm-tuyệt-đối-trong-web-client)
24. [Checklist Tự kiểm tra trước khi hoàn thành](#24-checklist-tự-kiểm-tra-trước-khi-hoàn-thành)
25. [Quy chuẩn Thiết kế Đáp ứng (Responsive Design & 4 Breakpoints)](#25-quy-chuẩn-thiết-kế-đáp-ứng-responsive-design--4-breakpoints)
26. [Quy chuẩn áp dụng UI/UX Agent Skills (`impeccable` & `design-taste-frontend`)](#26-quy-chuẩn-áp-dụng-UI/UX-agent-skill)
27. [Quy tắc Tài liệu Lịch sử & Plan theo dõi tiến độ](#27-quy-tắc-tài-liệu-lịch-sử--plan-theo-dõi-tiến-độ)
28. [Design system và xử lý lỗi API](#28-design-system-và-xử-lý-lỗi-api)

---

## 1. Phạm vi & Ngăn xếp Công nghệ (Tech Stack)

Tài liệu này là quy chuẩn kỹ thuật bắt buộc áp dụng cho cổng **Web Xem Phim dành cho Người dùng cuối (Web Client User Portal - frontend-pj4)**.

- **React:** `^19.2.x` (Functional Components + Hooks chuẩn React 19).
- **Styling:** `Tailwind CSS ^4.3.x` (Cấu hình qua `@tailwindcss/vite`, CSS-first, không dùng file `tailwind.config.js`).
- **Build Tool:** `Vite ^8.x`.
- **TypeScript:** `~6.x` (Strict mode toàn diện, cấm dùng `any`).
- **Routing:** `react-router-dom ^7.x` (Quản lý URL, phân trang, lọc phim, và bảo vệ route cá nhân).
- **Global State:** `@reduxjs/toolkit ^2.x` & `react-redux ^9.x` (Lưu trữ User Session, Thông báo, Trạng thái Player).
- **Trình phát Video Chuẩn:** **Vidstack Player (`@vidstack/react`)** tích hợp HLS `.m3u8`, đóng gói cục bộ qua npm (Local Bundle), **tuyệt đối không dùng CDN dynamic script**.
- **Bộ Icon:** `lucide-react` (Đồng nhất nét vẽ 1.5 - 2px, kích thước chuẩn 16/18/20px).
- **Thông báo & Hộp thoại Tương tác:** **SweetAlert2 (`sweetalert2`)** cấu hình giao diện Dark Slate Cinema (kính mờ, bo góc, icon hoạt họa sống động), đóng gói qua helper `src/utils/alert.ts`.
- **HTTP Client:** Native `fetch` wrapper tập trung (`fetchClient.ts`). **CẤM TUYỆT ĐỐI AXIOS**.

---

## 2. Kiến trúc thư mục Module-based

Toàn bộ mã nguồn chia theo tính năng (Module-based). Mỗi module quản lý trọn vẹn UI, logic nghiệp vụ, và API service của chính nó.

```text
src/
├── app/                              # Khởi tạo toàn cục, Router, Root Store
│   ├── App.tsx
│   ├── routes.tsx                    # Cấu hình Route tập trung
│   └── store.ts                      # Cấu hình Redux Toolkit store
│
├── modules/                          # Các Feature Module nghiệp vụ Client
│   ├── home/                         # Trang chủ: Hero Banner Slider, Phim đề cử, Danh sách thịnh hành
│   │   ├── components/               # HeroBanner.tsx, MovieSlider.tsx
│   │   └── pages/                    # HomePage.tsx
│   │
│   ├── movies/                       # Danh mục phim, Chi tiết phim, Bộ lọc phim
│   │   ├── components/               # MovieCard.tsx, MovieGrid.tsx, MovieFilterBar.tsx
│   │   ├── pages/                    # MovieListPage.tsx, MovieDetailPage.tsx
│   │   ├── services/                 # movieService.ts
│   │   └── types/                    # movie.types.ts
│   │
│   ├── watch/                        # Trang xem phim (Cinema Watch Page)
│   │   ├── components/               # VideoPlayer.tsx, EpisodeGrid.tsx, ServerSelector.tsx
│   │   ├── hooks/                    # useWatchProgress.ts (auto-save tiến độ xem)
│   │   ├── pages/                    # WatchPage.tsx
│   │   └── services/                 # streamingService.ts
│   │
│   ├── auth/                         # Đăng nhập, Đăng ký, OTP, Quên mật khẩu
│   │   ├── components/               # AuthModal.tsx, OtpInput.tsx, LoginForm.tsx
│   │   ├── services/                 # authService.ts
│   │   └── authSlice.ts              # Redux slice lưu thông tin đăng nhập
│   │
│   ├── history/                      # Lịch sử xem & Tiếp tục xem (Continue Watching)
│   │   ├── components/               # ContinueWatchingRow.tsx, HistoryItem.tsx
│   │   └── services/                 # historyService.ts
│   │
│   ├── favorites/                    # Danh sách phim yêu thích cá nhân
│   │   └── services/                 # favoriteService.ts
│   │
│   ├── membership/                   # Gói VIP, Bảng giá, Thanh toán QR PayOS
│   │   ├── components/               # PricingCard.tsx, PayOsQrModal.tsx
│   │   └── services/                 # paymentService.ts
│   │
│   ├── notification/                 # Thông báo cá nhân, Đếm chưa đọc
│   │   └── components/               # NotificationDropdown.tsx
│   │
│   └── account/                      # Quản lý Profile, Đổi mật khẩu, Avatar
│       ├── components/               # ProfileModal.tsx, ChangePasswordForm.tsx
│       └── services/                 # accountService.ts
│
├── components/                       # Shared Components (Dùng chung)
│   ├── ui/                           # UI Primitives: Button, Input, Modal, Badge, Dropdown, Skeleton
│   ├── layout/                       # ClientLayout, Header, NavigationBar, Footer
│   └── feedback/                     # LoadingSpinner, EmptyState, ErrorBoundary
│
├── api/                              # Network Layer
│   └── fetchClient.ts                # Wrapper native fetch (Bearer token, refresh token)
│
├── config/                           # Biến môi trường & cấu hình hằng số
│   └── env.ts                        # Wrapper an toàn cho import.meta.env
│
├── types/                            # Kiểu dữ liệu dùng chung (API response, Pagination)
│   └── common.types.ts
│
├── utils/                            # Helper functions (format thời lượng video, tiền VNĐ, ngày)
│   └── alert.ts                      # SweetAlert2 Dark Slate Cinema Wrapper (Toasts & Confirm Modals)
└── index.css                         # @import "tailwindcss"; + Custom theme tokens
```

---

## 3. Quy chuẩn React 19

1. **Truyền `ref` trực tiếp:** Trong React 19, `ref` là prop thông thường. **Không dùng `forwardRef`**.
   ```tsx
   // ✅ Đúng (React 19)
   interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
     variant?: "primary" | "secondary" | "danger";
     ref?: React.Ref<HTMLButtonElement>;
   }
   export const Button = ({
     variant = "primary",
     ref,
     children,
     ...props
   }: ButtonProps) => (
     <button ref={ref} className={`btn-${variant}`} {...props}>
       {children}
     </button>
   );
   ```
2. **Không lạm dụng `useMemo` / `useCallback`:** React 19 có compiler tự động tối ưu render. Chỉ dùng khi thực sự có tính toán vòng lặp lớn hoặc giữ tham chiếu dependencies cho subscription.
3. **Async Transition & Form Actions:** Dùng `useActionState` và `useTransition` cho các thao tác gửi yêu cầu (Đăng nhập, Lưu tiến độ, Thêm yêu thích) để kiểm soát cờ `isPending` mượt mà, không giật màn hình.

---

## 4. Quy chuẩn Tailwind CSS v4

1. **Khai báo CSS-first:** Tailwind v4 dùng `@import "tailwindcss";` trong `src/index.css`.
2. **Cấu hình Design Tokens bằng `@theme`:** Không tạo file `tailwind.config.js`. Mọi định nghĩa màu hoặc font đều khai báo trong CSS:

   ```css
   @import "tailwindcss";

   @theme {
     --font-sans:
       "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI",
       Roboto, sans-serif;

     /* Bảng màu Cyberpunk GenZ */
     --color-cyber-bg: #070913;
     --color-neon-cyan: #00f0ff;
     --color-neon-blue: #00a6ff;
     --color-ultra-violet: #9d00ff;
     --color-vibrant-magenta: #e100ff;
     --color-cyber-yellow: #ffee00;

     /* Bề mặt & Khung chứa */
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

   > Bảng màu đầy đủ, token ngữ nghĩa và quy chuẩn nút/trạng thái xem tại [`COLOR_PALETTE.md`](COLOR_PALETTE.md). `src/index.css` là nguồn chuẩn duy nhất.

3. **Không dùng CSS inline:** Trừ các trường hợp giá trị động bất khả kháng (như phần trăm thanh tiến trình video `style={{ width: `${progress}%` }}`).

---

## 5. Thiết kế UI/UX & Hệ màu Cyberpunk GenZ Cinema

Tuân thủ nguyên tắc: **Giao diện hài hòa, thân thiện, dễ nhìn, không quá tối và không quá sáng**.

### 5.1. Bảng màu chuẩn (nguồn chuẩn: DESIGN.md)

- **Nền chính (Background):** `bg-[#070913]` (`--color-cyber-bg` / `--color-surface-bg`).
  - ❌ **Tránh:** Màu đen tuyệt đối `#000000` (làm mất chiều sâu khối, gây mỏi mắt khi xem phim ban đêm).
  - ❌ **Tránh:** Nền trắng sáng `#ffffff` (gây chói lóa mắt).
- **Thẻ phim & Panel (Surface Cards):** `bg-[#0d1224]` (`--color-surface-card`) hoặc `bg-[#141c38]` khi hover, viền mờ `border-[#162038]` (`--color-surface-border`).
- **Màu chữ chuẩn hóa (Cinema Typography Colors):**
  - **Chữ tiêu đề phim / Khối chính:** `text-slate-100` (#f1f5f9) - trắng sáng dịu, rõ nét, nổi bật trên nền rạp tối.
  - **Chữ nội dung mô tả phim / Đánh giá (Body Text):** `text-slate-300` (#cbd5e1) - độ sáng cân bằng, dễ đọc lâu không mỏi mắt.
  - **Chữ thông số phụ / Metadata (Năm, Quốc gia, Thời lượng):** `text-slate-400` (#94a3b8).
  - **Chữ ghi chú / Disabled / Subtitle mờ:** `text-slate-500` (#64748b) / `text-slate-600`.
- **Màu điểm nhấn Cyberpunk (Neon Accents):**
  - Xem ngay / Nút chính: `bg-[#00F0FF] hover:bg-[#00A6FF] text-[#070913] font-bold` (`--color-brand-primary`).
  - Huy hiệu VIP / Doanh thu: `bg-[#9D00FF] text-white font-bold` (`--color-brand-accent`).
  - Huy hiệu Hot / Thịnh hành / Yêu thích: `bg-[#E100FF] text-white font-bold` (`--color-brand-hot`).
  - Huy hiệu 4K Ultra HD / Điểm sao: `bg-[#FFEE00] text-[#070913] font-bold` (`--color-brand-gold`).
  - Thành công / Đang phát: `emerald-400` (#10b981).
  - Lỗi / Hủy: `rose-500` (#f43f5e).
  - Viền phát sáng / Focus: `--color-surface-glow` (`rgba(0, 240, 255, 0.35)`) qua các class `shadow-glow-cyan`, `shadow-glow-magenta`, `shadow-glow-violet`.

Toàn bộ quyết định màu, typography, bố cục và pattern UI phải theo [`DESIGN.md`](DESIGN.md). `src/index.css` là nguồn token đang được code sử dụng. [`COLOR_PALETTE.md`](COLOR_PALETTE.md) là tài liệu palette cũ, chỉ để tra cứu/chuyển tiếp và phải được đồng bộ nếu token trong `DESIGN.md` thay đổi; không dùng nó làm tài liệu thiết kế chính.

### 5.2. Hiệu ứng & Tương tác

- Poster phim có hiệu ứng phóng to nhẹ khi rê chuột: `group-hover:scale-105 transition-transform duration-300 ease-out`.
- Nút bấm và các thẻ tương tác luôn có hiệu ứng phản hồi mềm: `active:scale-[0.98] transition-all`.

### 5.3. Quy chuẩn Font chữ & Cỡ chữ (Cinema Typography Hierarchy)

- **Font Family chính thức**: **`Plus Jakarta Sans`** (Font chữ bo cong nhẹ hiện đại, sang trọng, mang phong cách giải trí điện ảnh streaming cao cấp).
  - Cấu hình CSS: `font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;`
- **Bảng Thang Cỡ Chữ Chuẩn Web Client (Typography Scale Matrix)**:

| Phân cấp UI                         | Class Tailwind                     | Kích thước / Line-height | Độ đậm (Weight)  | Vị trí áp dụng                                                     |
| :---------------------------------- | :--------------------------------- | :----------------------- | :--------------- | :----------------------------------------------------------------- |
| **Hero Display Title**              | `text-4xl md:text-5xl lg:text-6xl` | 36px - 60px              | `font-extrabold` | Tên phim lớn nổi bật trên Hero Banner Slider trang chủ             |
| **Movie Title / Page Heading (H1)** | `text-2xl md:text-3xl`             | 24px - 30px              | `font-bold`      | Tên phim chính tại Trang chi tiết & Trang xem phim (WatchPage)     |
| **Section Heading (H2)**            | `text-xl md:text-2xl`              | 20px - 24px              | `font-bold`      | Tiêu đề khối (Phim Đề Cử, Phim Thịnh Hành, Phim Bộ Mới)            |
| **Movie Card Title / Modal Header** | `text-base md:text-lg`             | 16px - 18px              | `font-semibold`  | Tên phim trên các thẻ Poster dạng lưới, tiêu đề Auth Modal         |
| **Body & Synopsis**                 | `text-sm md:text-base`             | 14px - 16px              | `font-normal`    | Đoạn tóm tắt nội dung phim, văn bản giới thiệu, nội dung bình luận |
| **Episode & Action Button**         | `text-sm`                          | 14px / 20px              | `font-semibold`  | Nút số tập phim (Tập 1, 2...), Nút Xem ngay, Nút Đăng ký VIP       |
| **Metadata & Subtext**              | `text-xs md:text-sm`               | 12px - 14px              | `font-medium`    | Thông số phụ (Năm phát hành, Quốc gia, Thể loại, Điểm IMDb)        |
| **Badges & Tags**                   | `text-xs uppercase tracking-wider` | 11px - 12px              | `font-bold`      | Nhãn góc thẻ phim (VIP, 4K, FHD, TM/Vietsub, TẬP CUỐI)             |

---

## 6. Bố cục & Trải nghiệm Trang Xem Phim (Watch Page Layout)

1. **Khung Player tỷ lệ chuẩn (16:9 hoặc 21:9):**
   - Hỗ trợ chế độ **"Rạp chiếu phim (Cinema Mode / Mở rộng màn hình)"**: Mở rộng khung player chiếm trọn chiều ngang màn hình mà chưa cần vào Fullscreen.
2. **Cụm thao tác nhanh ngay dưới Player:**
   - Nút Yêu thích (❤️ Favorite), Chia sẻ link, Báo lỗi phim, Chọn Server phát (Server VIP / Server Dự phòng).
3. **Danh sách tập phim (Dành cho Phim Bộ - Series):**
   - Lưới số tập (Tập 1, 2, 3...) chia theo nhóm (1-50, 51-100), highlight rõ ràng tập đang phát bằng màu Primary Accent (`bg-cyan-500 text-slate-950 font-bold`).
4. **Phần thông tin phụ:** Tóm tắt nội dung, Đạo diễn, Diễn viên, và Box Bình luận / Đánh giá sao.

---

## 7. Trình phát Video Hiện đại (Vidstack Player & HLS Streaming)

1. **Ưu tiên sử dụng Vidstack Player (`@vidstack/react`):**
   - Đóng gói cục bộ qua npm (Local Bundle), **CẤM** chèn thẻ `<script src="https://cdn.jsdelivr.net/...@latest">` để tránh rủi ro đứt mạng hoặc CDN sập.
   - Nhận diện và phát tự động file chỉ mục HLS `.m3u8` từ Backend Spring Boot kèm `playbackToken`.
2. **Tính năng bắt buộc của Player:**
   - **Đổi độ phân giải:** Tự động nhận diện các track chất lượng trong file `.m3u8` (Auto, 1080p, 720p, 480p).
   - **Phím tắt bàn phím (Keyboard Shortcuts):**
     - Phím `Space` hoặc `K`: Tạm dừng / Phát tiếp (Play / Pause).
     - Phím `F`: Bật / Tắt toàn màn hình (Fullscreen).
     - Phím `M`: Bật / Tắt tiếng (Mute).
     - Phím `Mũi tên Trái / Phải` (hoặc `J` / `L`): Tua lùi / Tua tới 5 - 10 giây.
     - Phím `Mũi tên Lên / Xuống`: Tăng / Giảm âm lượng.
   - **Thumbnail Preview Tooltip:** Hiển thị khung ảnh xem trước khi người dùng rê chuột dọc thanh timeline tua phim.
   - **Nút tùy chỉnh phim:** Hỗ trợ nút "Bỏ qua giới thiệu (Skip Intro 90s)" và "Tập tiếp theo (Next Episode)".
   - **Picture-in-Picture (PiP):** Thu nhỏ video góc dưới để người dùng vừa xem vừa lướt xem danh sách phim hoặc bình luận.

---

## 8. Quản lý Lịch sử xem & Tiếp tục xem (Continue Watching)

1. **Auto-save Progress (Lưu lịch sử xem):**
   - Sử dụng hook `useWatchProgress`: Lắng nghe thời gian phát của video (`currentTime`).
   - Debounce gửi API cập nhật tiến độ xem sau mỗi **5 - 10 giây** hoặc khi người dùng bấm `Pause` / tắt trình duyệt (`beforeunload`).
2. **Tự động tua tiếp (Resume Playback):**
   - Khi người dùng bấm xem lại bộ phim đang xem dở, Player tự động nhảy đến số giây đã lưu trước đó và hiển thị thông báo nhỏ qua SweetAlert2 Toast: _"Đã tiếp tục từ phút 14:20"_.

---

## 9. Phim Yêu thích & Tương tác Người dùng

1. **Nút Yêu thích (Favorite):** Đổi màu tức thì (Optimistic UI) sang màu đỏ tim `text-rose-500` khi bấm, sau đó gọi API ngầm. Nếu lỗi thì revert lại trạng thái cũ và báo lỗi qua Toast.
2. **Đánh giá sao & Bình luận:** Hiển thị điểm số trung bình (ví dụ: `★ 8.8/10`), kiểm tra đăng nhập trước khi cho phép gửi đánh giá. Nếu chưa đăng nhập, mở SweetAlert2 modal nhắc nhở đăng nhập.

---

## 10. Gói Membership VIP & Thanh toán VietQR PayOS

1. **Bảng giá VIP:** Hiển thị rõ ràng quyền lợi (Xem chất lượng 1080p/4K, Không quảng cáo, Tải xuống, Số thiết bị).
2. **Thanh toán VietQR PayOS:**
   - Gọi Backend tạo đơn thanh toán $\rightarrow$ Nhận link thanh toán và mã QR VietQR.
   - Hiển thị Modal quét mã QR với thời gian đếm ngược (Countdown timer 15 phút).
   - Polling trạng thái đơn hàng (`/api/v1/payment/check-status/:orderId`) mỗi 3 giây $\rightarrow$ Tự động chuyển màn hình SweetAlert2 thành công: _"Thanh toán thành công! Bạn đã được kích hoạt VIP"_ ngay khi nhận tiền.

---

## 11. Quy tắc Kiểm tra và Tái sử dụng Component (DRY)

1. **Nguyên tắc "Tìm trước khi tạo":** Khi cần bất kỳ thành phần nào, bắt buộc kiểm tra thư mục `src/components/ui/` trước.
2. **Ưu tiên mở rộng qua Props/Variants:**
   - Cần nút màu đỏ? Dùng `<Button variant="danger">`.
   - Cần nút nhỏ? Dùng `<Button size="sm">`.
   - **CẤM TUYỆT ĐỐI**: Tạo `DeleteButton.tsx`, `SaveButton.tsx`, `UserModal.tsx`, `MovieModal.tsx` khi có thể tái sử dụng `Button.tsx` và `Modal.tsx`.
3. **Phân định ranh giới:**
   - Component chung (`src/components/ui/`): Không chứa bất kỳ logic gọi API hay nghiệp vụ của một module cụ thể.
   - Component nghiệp vụ (`src/modules/<feature>/components/`): Nhận dữ liệu của module và lắp ghép từ các component UI chung.

---

## 12. Tiêu chuẩn các UI Primitives dùng chung

Mọi dự án phải có các UI Primitives tối thiểu sau trong `src/components/ui/`:

- **Button:** Hỗ trợ variants (`primary`, `secondary`, `outline`, `ghost`, `danger`), sizes (`sm`, `md`, `lg`), và prop `isLoading`.
- **Input / Textarea:** Hỗ trợ nhãn `label`, dòng báo lỗi `error`, icon đầu/cuối `leftIcon`/`rightIcon`.
- **Select / Dropdown:** Giao diện đồng bộ dark slate, không dùng dropdown mặc định thô của trình duyệt nếu gây lệch thẩm mỹ.
- **Modal / Dialog:** Có animation phóng to/mờ mờ (`backdrop-blur-sm`), nút đóng `X`, đóng khi bấm ngoài backdrop hoặc phím `Escape`.
- **Badge:** Hiển thị nhãn trạng thái (`VIP`, `Phim Bộ`, `Phim Lẻ`, `FHD`, `4K`).
- **Skeleton:** Dùng làm placeholder nhấp nháy (`animate-pulse bg-slate-850`) khi poster hoặc danh sách đang tải.

---

## 13. Quản lý Form & Validation

1. **Hiển thị lỗi rõ ràng:** Lỗi nhập liệu phải hiển thị ngay dưới ô Input màu `text-rose-400 text-xs mt-1`, viền input đổi sang `border-rose-500`.
2. **Khóa nút khi Submit:** Nút bấm submit form phải tự động chuyển sang trạng thái disabled + hiển thị spinner khi đang gửi dữ liệu, tránh người dùng bấm double-click tạo đơn lặp.
3. **Reset form đúng cách:** Xóa sạch lỗi và dữ liệu tạm khi người dùng đóng modal hoặc chuyển tab.

---

## 14. Quản lý State, Debounce Tìm kiếm & Đồng bộ URL (useSearchParams)

1. **Phân cấp State rõ ràng:**
   - **Local State (`useState`):** Bật/tắt popup modal, giá trị input form tạm thời, tab đang active.
   - **URL State (`useSearchParams`):** Bộ lọc thể loại, từ khóa tìm kiếm, quốc gia, năm phát hành, sắp xếp, trang hiện tại.
   - **Redux Toolkit (`src/app/store.ts`):** Chỉ dùng cho dữ liệu chia sẻ toàn ứng dụng:
     - Thông tin tài khoản đăng nhập (`authSlice`).
     - Số lượng thông báo chưa đọc (`notificationSlice`).
     - Trạng thái trình phát thu nhỏ PiP / Âm lượng toàn cục (`playerSlice`).
   - **Cấm:** Không đưa toàn bộ danh sách dữ liệu từ API vào Redux Store nếu danh sách đó chỉ sử dụng trên 1 màn hình duy nhất.
2. **Debounce Tìm kiếm:**
   - Ô tìm kiếm phim / diễn viên trên Header bắt buộc có **Debounce 300ms - 500ms** trước khi gửi API tìm kiếm, tránh việc gõ mỗi ký tự lại gửi request gây quá tải server.
3. **Đồng bộ 2 chiều với URL SearchParams:**
   - Mọi bộ lọc tại `MovieFilterBar` phải cập nhật trực tiếp vào URL (ví dụ: `/movies?genre=action&year=2026&page=2`).
   - Khi người dùng F5 hoặc chia sẻ đường link cho bạn bè, trang phim phải tự động khôi phục đúng bộ lọc đã chọn.

---

## 15. Điều hướng & Bảo vệ Route (React Router v7)

1. **Tách biệt Layout:**
   - `ClientLayout`: Header xem phim, thanh tìm kiếm, Banner, Footer.
2. **Protected Route:** Bọc các route cần đăng nhập (Lịch sử xem, Phim yêu thích, Cài đặt tài khoản):
   ```tsx
   <Route element={<ProtectedRoute />}>
     <Route path="/favorites" element={<FavoritesPage />} />
     <Route path="/history" element={<HistoryPage />} />
     <Route path="/account" element={<AccountPage />} />
   </Route>
   ```
3. **Xử lý 404:** Có trang `NotFoundPage` thân thiện, dẫn người dùng quay về Trang chủ.

---

## 16. HTTP Client & Kết nối Mạng (Native Fetch - CẤM AXIOS)

1. **Cấm tuyệt đối thư viện Axios:** Không cài `axios` vào `package.json`.
2. **Tập trung tại `src/api/fetchClient.ts`:**
   - Tự động gắn header `Authorization: Bearer <accessToken>`.
   - Bắt buộc gắn `credentials: 'include'` để trao đổi HttpOnly Refresh Token Cookie.
   - Bắt mã lỗi `401 Unauthorized` $\rightarrow$ Tự động gọi endpoint `/auth/refresh-token` $\rightarrow$ Lưu `accessToken` mới và gửi lại request cũ.
   - Nếu refresh thất bại $\rightarrow$ Đăng xuất, xóa storage và chuyển hướng về trang đăng nhập.

---

## 17. Khớp nối Contract API Backend Spring Boot (ApiResponseDto)

`duration` của movie và episode trong API backend là số giây. Chỉ chuyển sang phút ở view model hoặc khi render giao diện; không gán thẳng `duration` API vào trường `durationMinutes`.

Backend Spring Boot trả về cấu trúc phẳng (`ApiResponseDto`):

```typescript
export interface ApiResponse<T> {
  status: "success" | "error";
  code: string;
  message: string;
  data: T;
  pagination?: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  } | null;
  errors?: Record<string, string[]> | null;
  timestamp: string;
}
```

- Mọi hàm trong `service` phải unwrap dữ liệu và trả về kiểu dữ liệu đích (`Promise<T>` hoặc `Promise<ApiResponse<T>>`).
- Xử lý mã lỗi chuẩn hóa theo `code` (ví dụ: `AUTH_INVALID_CREDENTIALS`, `MOVIE_NOT_FOUND`).

---

## 18. Quản lý Biến môi trường & Cấu hình (Environment Config)

1. **Tập trung tại `src/config/env.ts`:**
   ```typescript
   export const env = {
     apiUrl: import.meta.env.VITE_API_URL || "http://localhost:3004/api/v1",
     appName: import.meta.env.VITE_APP_NAME || "Movie Streaming",
     storageBaseUrl: import.meta.env.VITE_STORAGE_BASE_URL || "",
   } as const;
   ```
2. **Nguyên tắc an toàn:**
   - Mọi biến frontend đều phải có tiền tố `VITE_`.
   - **CẤM TUYỆT ĐỐI** lưu trữ secret key, private key, payment secret trong code frontend.

---

## 19. Quy chuẩn TypeScript & Kiểu dữ liệu

1. **Cấm dùng `any`:** Nếu dữ liệu chưa xác định rõ, dùng `unknown` và viết type-guard để kiểm tra.
2. **Đồng bộ Enums với Backend:**
   - `AgeRating`: `"P" | "K" | "T13" | "T16" | "T18" | "C"`
   - `AudioTrackType`: `"VIETSUB" | "DUBBED" | "VOICEOVER" | "MULTI_AUDIO"`
   - `VideoQuality`: `"HD" | "FULL_HD" | "FOUR_K"`
   - `MovieType`: `"SINGLE" | "SERIES"`
3. **Interface cho Entity:**
   ```typescript
   export interface Movie {
     id: string;
     title: string;
     slug: string;
     posterUrl: string;
     backdropUrl: string;
     type: "SINGLE" | "SERIES";
     quality: "HD" | "FULL_HD" | "FOUR_K";
     ageRating: "P" | "K" | "T13" | "T16" | "T18" | "C";
   }
   ```
4. **Không ép kiểu mù quáng (`as unknown as TargetType`).**

---

## 20. Tối ưu Hiệu năng, Dọn dẹp Tài nguyên & AbortController

1. **Lazy Loading Routes:** Áp dụng `React.lazy` và `Suspense` cho các trang chi tiết phim hoặc trang tài khoản lớn để tối ưu First Load.
2. **Tối ưu hình ảnh Poster/Backdrop:** Sử dụng `loading="lazy"` cho ảnh bên dưới màn hình cuộn, luôn kèm fallback ảnh mặc định khi link ảnh lỗi (`onError`).
3. **Ngắt Request dở dang qua AbortController:**
   - Khi người dùng bấm chuyển đổi liên tục giữa các tập phim hoặc chuyển route, hàm gọi API phát video phải kích hoạt `AbortController.abort()` để tránh chồng chéo dữ liệu và tiết kiệm băng thông.
4. **Dọn dẹp Player khi Unmount (Cleanup Effect):**
   - Mọi `setInterval`, `addEventListener`, và instance phát video của Vidstack phải được giải phóng và hủy triệt để trong hàm return của `useEffect`, tránh tình trạng video cũ vẫn phát âm thanh ngầm khi người dùng đã chuyển trang.

---

## 21. Xử lý Lỗi, Hộp thoại Cảnh báo & Thông báo SweetAlert2 (Cinema Dark Slate)

Hệ thống thông báo và hộp thoại tương tác của Web Client sử dụng thư viện **SweetAlert2 (`sweetalert2`)** được tùy biến riêng theo hệ màu **Dark Slate Cinema** (không dùng giao diện trắng mặc định gây chói mắt).

### 21.1. Cấu hình Wrapper tập trung (`src/utils/alert.ts`)

Mọi thông báo đều gọi qua module `src/utils/alert.ts` để đảm bảo tính đồng bộ và thẩm mỹ:

```typescript
import Swal from "sweetalert2";

// 1. Cấu hình Toast góc màn hình (Top-End Toast)
const CinemaToast = Swal.mixin({
  toast: true,
  position: "top-end",
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  background: "#131c2e", // Slate 900
  color: "#f1f5f9", // Slate 100
  customClass: {
    popup: "border border-slate-700/80 shadow-xl rounded-xl backdrop-blur-md",
    timerProgressBar: "bg-cyan-500",
  },
  didOpen: (toast) => {
    toast.onmouseenter = Swal.stopTimer;
    toast.onmouseleave = Swal.resumeTimer;
  },
});

export const showToast = {
  success: (message: string) =>
    CinemaToast.fire({ icon: "success", title: message, iconColor: "#10b981" }),
  error: (message: string) =>
    CinemaToast.fire({ icon: "error", title: message, iconColor: "#f43f5e" }),
  info: (message: string) =>
    CinemaToast.fire({ icon: "info", title: message, iconColor: "#06b6d4" }),
  warning: (message: string) =>
    CinemaToast.fire({ icon: "warning", title: message, iconColor: "#f59e0b" }),
};

// 2. Hộp thoại Xác nhận / Cảnh báo lớn ở giữa màn hình (Confirm Dialog)
export const showConfirmDialog = async ({
  title,
  text,
  confirmText = "Xác nhận",
  cancelText = "Hủy",
  icon = "warning",
}: {
  title: string;
  text: string;
  confirmText?: string;
  cancelText?: string;
  icon?: "warning" | "error" | "success" | "info" | "question";
}) => {
  return Swal.fire({
    title,
    text,
    icon,
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    background: "#131c2e",
    color: "#f1f5f9",
    customClass: {
      popup:
        "border border-slate-700/80 rounded-2xl shadow-2xl backdrop-blur-md",
      title: "text-xl font-bold text-slate-100",
      htmlContainer: "text-sm text-slate-300",
      confirmButton:
        "px-5 py-2.5 rounded-xl font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-md active:scale-[0.98] transition-all mx-1.5",
      cancelButton:
        "px-5 py-2.5 rounded-xl font-medium bg-slate-700/80 hover:bg-slate-700 text-slate-200 border border-slate-600/50 active:scale-[0.98] transition-all mx-1.5",
    },
    buttonsStyling: false,
  });
};
```

### 21.2. Kịch bản ứng dụng SweetAlert2 trong Web Client

- **Toast góc màn hình:**
  - _"Đã lưu phim vào danh sách yêu thích"_ ❤️.
  - _"Đã tiếp tục phát từ phút 14:20"_ ⏱️.
  - _"Đã sao chép liên kết chia sẻ phim"_.
  - _"Đã gửi đánh giá thành công"_.
- **Modal trung tâm (Dialog):**
  - **Nhắc nhở VIP:** Khi người dùng xem phim chất lượng 4K mà chưa có VIP $\rightarrow$ Mở Modal mời nâng cấp VIP kèm nút _"Xem bảng giá ngay"_.
  - **Yêu cầu đăng nhập:** Khi người dùng chưa đăng nhập mà bấm Thêm yêu thích hoặc Đánh giá $\rightarrow$ Mở Modal nhắc đăng nhập.
  - **Xác nhận hành động:** Khi người dùng bấm _"Xóa sạch lịch sử xem"_ hoặc _"Đăng xuất tài khoản"_.

---

## 22. Quy tắc Đặt tên (Naming Conventions)

| Đối tượng               | Quy tắc                             | Ví dụ                                    |
| :---------------------- | :---------------------------------- | :--------------------------------------- |
| **Component File**      | PascalCase                          | `MovieCard.tsx`, `VideoPlayer.tsx`       |
| **Custom Hook**         | camelCase (bắt đầu bằng `use`)      | `useWatchProgress.ts`, `useAuth.ts`      |
| **Service File**        | camelCase (kết thúc bằng `Service`) | `movieService.ts`, `streamingService.ts` |
| **Interface / Type**    | PascalCase                          | `MovieDetailDto`, `ApiResponse<T>`       |
| **Hằng số / Enum**      | UPPER_SNAKE_CASE                    | `API_TIMEOUT`, `VIDEO_QUALITY`           |
| **CSS Utility Classes** | kebab-case (chuẩn Tailwind)         | `bg-slate-900`, `text-cyan-400`          |

---

## 23. CẤM TUYỆT ĐỐI TRONG WEB CLIENT

- ❌ **CẤM cài đặt và sử dụng Axios** (bắt buộc dùng `fetchClient`).
- ❌ **CẤM sử dụng `window.alert()` hoặc `window.confirm()` thô của trình duyệt** (bắt buộc dùng helper `src/utils/alert.ts` của SweetAlert2).
- ❌ **CẤM chèn thẻ `<script src="...jsdelivr...">` động** để nạp player (bắt buộc đóng gói qua npm để tránh sập CDN).
- ❌ **CẤM sử dụng màu nền đen xì `#000000` hoặc màu trắng toát** gây chói và mỏi mắt người dùng.
- ❌ **CẤM hardcode URL API** trong components hoặc services.
- ❌ **CẤM dùng kiểu `any`** trong TypeScript.
- ❌ **CẤM sao chép component trùng lặp** chỉ để thay đổi 1-2 class màu sắc.
- ❌ **CẤM mutate state trực tiếp** (như `state.push(...)`).
- ❌ **CẤM gọi API trực tiếp trong thân Component** mà không qua tầng Service hoặc Hook.
- ❌ **CẤM tạo file cấu hình `tailwind.config.js`** (Tailwind v4 cấu hình trực tiếp qua CSS `@theme`).

---

## 24. Checklist Tự kiểm tra trước khi hoàn thành

Trước khi hoàn thành bất kỳ chức năng nào, phải xác nhận:

- [ ] Đã kiểm tra component dùng chung trong `components/ui/` trước khi viết mới chưa?
- [ ] Giao diện có đạt chuẩn hệ màu Cyberpunk GenZ (theo `COLOR_PALETTE.md`) dịu mắt, thân thiện, không quá tối/sáng?
- [ ] Khung Player có hỗ trợ đầy đủ phím tắt, đổi chất lượng, và lưu tiến độ xem không?
- [ ] Có gọi API thông qua `fetchClient` (tuyệt đối không dùng `axios`) không?
- [ ] Các thông báo và hộp thoại xác nhận đã sử dụng SweetAlert2 wrapper (`src/utils/alert.ts`) chưa?
- [ ] Ô tìm kiếm và bộ lọc đã có Debounce và đồng bộ 2 chiều với `useSearchParams` chưa?
- [ ] Các request mạng và Player đã có `AbortController` và hàm dọn dẹp (cleanup) khi unmount chưa?
- [ ] Đã kiểm tra hiển thị responsive trên 4 nhóm thiết bị (Mobile, Tablet, Laptop, PC)?
- [ ] Không có cảnh báo linter (`oxlint` hoặc `tsc -b`) và không còn kiểu `any`?
- [ ] Đã thêm entry mới vào `AGENTS_HISTORY.md` cho thay đổi vừa thực hiện chưa?
- [ ] Đã tạo/cập nhật file `plan/plan_<tên_feature>_<ngày>_<tháng>_<năm>.md` theo `plan/PLAN_TEMPLATE.md` chưa?
- [ ] Nếu thay đổi màu/token, đã đồng bộ `COLOR_PALETTE.md` và `src/index.css` chưa?

---

## 25. Quy chuẩn Thiết kế Đáp ứng (Responsive Design & 4 Breakpoints)

Trang Web Xem Phim bắt buộc phải tối ưu trải nghiệm thị giác và thao tác mượt mà trên **4 nhóm thiết bị tiêu chuẩn**:

### 25.1. Bảng 4 Nhóm Breakpoints Tiêu Chuẩn

| Nhóm Thiết Bị           | Kích Thước Màn Hình | Tiền Tố Tailwind                 | Mục Tiêu Bố Cục Web Xem Phim                                                                                                                                                    |
| :---------------------- | :------------------ | :------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **1. Phone (Mobile)**   | `< 640px`           | `base` (không có tiền tố)        | Layout 1 cột. Header dạng rút gọn, Menu điều hướng dạng **Off-canvas Drawer** trượt nổi có Backdrop Blur Overlay. Player video chiếm 100% bề ngang. Touch target $\ge$ 36x36px. |
| **2. Tablet**           | `640px` – `1023px`  | `sm:` (640px) & `md:` (768px)    | Lưới poster phim 2–3 cột (`sm:grid-cols-2 md:grid-cols-3`). Khung Player giữ tỷ lệ 16:9 sắc nét, danh sách tập phim xếp dạng lưới cuộn ngang hoặc thu gọn tiện lợi.             |
| **3. Laptop**           | `1024px` – `1279px` | `lg:` (1024px)                   | Bố cục đầy đủ chuẩn Cinema. Thanh điều hướng ngang hoàn chỉnh. Trang xem phim hiển thị song song Khung Player bên trái và Danh sách Tập phim / Đề xuất bên phải.                |
| **4. PC / Desktop Lớn** | `≥ 1280px`          | `xl:` (1280px) & `2xl:` (1536px) | Trải nghiệm rạp chiếu phim đỉnh cao. Chế độ Cinema Mode mở rộng tối đa khung hình, Lưới danh mục phim hiển thị 5–6 cột (`xl:grid-cols-5 2xl:grid-cols-6`).                      |

### 25.2. Quy Chuẩn Điều Hướng Trên Mobile & Tablet

1. **Off-canvas Navigation Drawer:**
   - Trên màn hình `< lg`, toàn bộ menu danh mục (Phim lẻ, Phim bộ, Thể loại, Bảng xếp hạng) được gom vào nút Hamburger menu.
   - Khi bấm mở menu: Drawer trượt từ cạnh trái vào màn hình với animation mượt mà.
   - **Lớp phủ mờ bắt buộc (Backdrop Blur Overlay):** `fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-40 transition-opacity`.
   - Người dùng chạm vào lớp phủ mờ hoặc bấm vào bất kỳ liên kết chuyển trang nào thì Drawer **tự động đóng**.

2. **Quy chuẩn Vùng Chạm Cảm Ứng (Touch Target):**
   - Mọi nút bấm tương tác trên Player (Play/Pause, Skip 10s, Bật âm thanh, Nút chọn tập phim) trên thiết bị di động phải có diện tích chạm tối thiểu **36x36px** (khuyến nghị 40x40px) để ngón tay dễ dàng thao tác mà không bị bấm nhầm.

---

## 26. Quy chuẩn áp dụng UI/UX Agent Skills (`impeccable` & `design-taste-frontend`)

- Khi dựng mới hoặc nâng cấp giao diện Client, bắt buộc áp dụng tư duy bố cục, phân cấp thị giác (visual hierarchy), spacing và micro-interactions từ `.agents/skills/design-taste-frontend/SKILL.md` và `.agents/skills/impeccable/SKILL.md`.
- **Nguyên tắc bất di bất dịch:** Tuyệt đối tuân thủ bảng màu Cyberpunk GenZ, `sweetalert2`, `fetchClient.ts` (cấm Axios) và 4 breakpoints đã quy định ở trên; không ghi đè bằng màu sắc hay thư viện mặc định của skill.

---

## 27. Quy tắc Tài liệu Lịch sử & Plan theo dõi tiến độ

Mọi thay đổi mã nguồn phải đi kèm tài liệu theo dõi để người sau đọc lại hiểu được **đã làm gì** và **đang làm tới đâu**. Áp dụng cùng cơ chế với backend-pj4.

### 27.1. `AGENTS_HISTORY.md` — Nhật ký thay đổi

- Ghi lại lịch sử thay đổi do AI/người thực hiện, **sắp xếp mới nhất → cũ nhất**.
- Mỗi entry theo mẫu:

  ```markdown
  ### YYYY-MM-DD - vX.Y - Tiêu đề ngắn gọn

  **Thực hiện:** 1-2 câu mô tả mục tiêu.

  **File thay đổi:** N files (liệt kê hoặc tóm tắt).

  #### Chi tiết thay đổi:

  1. **Nhóm thay đổi 1:** mô tả + đường dẫn file.
  2. **Nhóm thay đổi 2:** ...
  ```

- Nêu rõ lý do với thay đổi lớn (quyết định kiến trúc, đánh đổi).

### 27.2. `plan/` — Kế hoạch triển khai & theo dõi tiến độ

- Tên file: `plan_<ten_chuc_nang_ngan_gon>_<ngay>_<thang>_<nam>.md`
  (ví dụ: `plan_movie_filter_06_12_2026.md`).
- Nội dung theo template `plan/PLAN_TEMPLATE.md`.
- Vòng đời trạng thái: `DRAFT → APPROVED → IN PROGRESS → COMPLETED`.
- Trong lúc làm, tick dần checklist trong plan để phản ánh tiến độ thực tế.

### 27.3. Khi nào bắt buộc tạo/cập nhật

- Người dùng **chốt phương án** triển khai → tạo file plan mới từ template.
- Đang triển khai → cập nhật checklist/trạng thái trong plan.
- **Code xong** → bắt buộc:
  - Thêm entry mới vào `AGENTS_HISTORY.md`.
  - Đánh dấu plan tương ứng là `COMPLETED`.
  - Cập nhật `COLOR_PALETTE.md` nếu có thay đổi màu/token.
  - Cập nhật chính `AGENTS.md` nếu thay đổi cấu trúc thư mục, quy ước đặt tên hoặc design tokens.

**Không được coi feature là hoàn thành nếu chưa cập nhật đầy đủ `AGENTS_HISTORY.md` và file `plan/` tương ứng.**

---

## 28. Design system và xử lý lỗi API

- [`DESIGN.md`](DESIGN.md) là nguồn chuẩn chính cho màu sắc, bố cục, typography và tương tác. `src/index.css` là nguồn token code; `COLOR_PALETTE.md` là tài liệu cũ để đối chiếu, cần đồng bộ khi DESIGN/token thay đổi.
- [`API_ERRORS.md`](API_ERRORS.md) là quy chuẩn và catalog `code`; [`src/api/errorMessages.ts`](src/api/errorMessages.ts) là mapping runtime duy nhất từ code sang thông báo tiếng Việt và field mặc định. Đối chiếu `backend-pj4/.../common/constants/ErrorCode.java`; mã phát sinh riêng ở security/filter/controller cũng phải được ghi vào catalog và mapping.
- Trước khi sửa page/component, đọc `DESIGN.md` và kiểm tra tokens trong `src/index.css`.
- Trước khi sửa fetch client, service, submit form hoặc error UI, đọc `API_ERRORS.md` và đối chiếu controller/DTO backend.
- Khi làm plan nối API, mỗi task phải đáp ứng data integrity trong `DESIGN.md` và error state trong `API_ERRORS.md`.
- Skill UI/UX chỉ bổ sung hướng dẫn; không ghi đè brand, API contract hoặc quy tắc dự án.
- Không render mock như data thật; loading, empty, unavailable và error là trạng thái riêng.
- Không đưa raw backend message/code, token hoặc stack trace lên UI. Field error đặt cạnh field; abort khi đổi route/filter không hiện toast.
- 401 dùng refresh flow tập trung; 403 giữ business code để phân biệt quyền/trạng thái.
- Build thành công không đủ để đánh dấu feature hoàn tất; cần kiểm tra API/UX state theo plan.
