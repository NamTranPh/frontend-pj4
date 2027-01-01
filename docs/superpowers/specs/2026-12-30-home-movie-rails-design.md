# Thiết kế các dãy phim trang chủ

## Mục tiêu

Giúp người xem nhận diện phim, tiến độ xem và nội dung đáng xem nhanh hơn trên trang chủ. Giữ dữ liệu API thật, tiếng Việt, bảng màu và hai theme theo DESIGN.md.

## Phạm vi

- “Đang xem”: ảnh poster, tên phim ở ngoài khung ảnh, tiến độ tím sang hồng nằm trên mép dưới ảnh; VIP và điểm đánh giá nằm cùng hàng trên ảnh; nhãn “Mới” khi phim được tạo trong bảy ngày gần nhất.
- Các dãy phim trang chủ: poster/tên rõ khi chưa hover; desktop hover hoặc focus hiện panel nổi lớn như ảnh tham chiếu, gồm ảnh ngang, xem ngay, lưu xem sau, chia sẻ, tên, đánh giá, thông tin phim và mô tả cuộn độc lập. Không thêm dữ liệu giả; trường API không có thì ẩn.
- Dãy phim cuộn ngang bằng kéo chuột, vuốt và nút mũi tên đặt ở hai mép dãy khi có phần tử vượt viewport; mobile ẩn nút. Nút có trạng thái đầu/cuối và chỉ xuất hiện khi thực sự cuộn được.
- Sau “Đánh giá cao nhất”: Top 10 phim lẻ nổi bật dùng cùng API featured với `type=SINGLE`, card xếp hạng và màu theo mẫu hiện có ở trang xem.

## Ràng buộc và dữ liệu

- `WatchHistoryResult` backend hiện có poster và `progress` nhưng chưa có VIP, rating, `createdAt`. Query handler đã tải phim theo lô; mở rộng response từ đối tượng phim đã nạp, không gọi từng phim từ browser. Bổ sung các trường cần cho hiển thị; chuẩn hóa `progress` 0–100 trên UI và dự phòng khi null/sai miền.
- `Movie` client có `createdAt`, `isVip`, `rating`, `description`; thêm trường API chỉ khi ảnh mẫu yêu cầu và backend có dữ liệu thật.
- Panel nổi dùng portal ngoài container `overflow-x-auto`, căn theo poster và né biên viewport. Đóng khi rời cả poster và panel, khi cuộn rail/trang, Escape, đổi route; không che thao tác ở card khác. Ở thiết bị touch, card dẫn tới trang phim, không ép hover.
- Ảnh lỗi có fallback; `prefers-reduced-motion` giảm chuyển động. Hành động icon có nhãn truy cập, focus rõ, mục tiêu chạm đủ lớn.

## Chốt màu và bố cục

- Giữ palette Fuseflix theo `DESIGN.md` và token trong `src/index.css`; ảnh mẫu chỉ dẫn bố cục, không thay màu thương hiệu. Nền dark `#070913`, surface `#0d1224`; nền light `#F4F7FB`, surface trắng. Viền card nhẹ; panel nổi dùng shadow trung tính, không phủ glow neon dày.
- Thanh tiến độ là gradient tím VIP `#9D00FF` → hồng yêu thích `#E100FF` ở cả hai theme, nằm sát mép dưới ảnh; thêm tên truy cập cho tiến độ, không truyền đạt chỉ bằng màu. Track có tương phản với ảnh và progress chiếm đúng 0–100%.
- Điểm đánh giá dùng vàng `#FFEE00` trên badge tối, hoặc amber đậm trên surface sáng; không đổi sang cam của ảnh mẫu. VIP dùng tím, hành động chính cyan (`#00F0FF` dark/`#00A6FF` light). “Mới” dùng ribbon tím có chữ trắng. Màu xếp hạng đỏ/cam/vàng/xanh lá/tím là lớp phủ trang trí lặp mỗi năm phim, còn số hạng và tên luôn đọc được trên nền riêng.
- Poster card và tên là hai vùng tách biệt; chỉ vùng ảnh bo góc, title dưới ảnh không bị khung ngoài bao. Dãy card dùng nhịp khoảng cách thống nhất ở mobile/tablet/desktop. Panel hover dùng backdrop ngang 16:9, bề rộng giới hạn theo viewport, mô tả có max-height và cuộn riêng.
- Panel không được che focus; khi chuyển focus từ card sang panel thì vẫn mở, ra ngoài mới đóng. Không dùng link bọc nút lồng nhau; các hành động xem/lưu/chia sẻ là control độc lập. Mobile/touch đọc thông tin qua trang chi tiết.
- Nút rail chỉ hiện khi overflow ở desktop; có nhãn và trạng thái disabled tại hai đầu. Rail vẫn cuộn bằng bàn phím khi focus, còn mobile vuốt native. Giữ touch target tối thiểu 44×44px và focus ring nhìn rõ ở hai theme.
- Chuyển động panel 150–300ms, không animate kích thước layout; `prefers-reduced-motion` tắt hiệu ứng phóng/reveal. Hover có độ trễ ngắn để tránh panel nhấp nháy khi rê qua rail, nhưng đóng ngay khi điều hướng hoặc cuộn.

## Responsive: Home, Header, Footer

- Bốn dải theo **CSS viewport**, không suy từ số inch màn hình: điện thoại dưới 640px; tablet 640–1023px; laptop 1024–1535px; PC từ 1536px. Trong mỗi dải, width/gap/font tiếp tục co giãn bằng `clamp()`, `minmax()` hoặc container query; breakpoint chỉ đổi cấu trúc khi thiếu chỗ.
- Header, mọi section Home và Footer dùng cùng trục container: rộng `100% - 2 × gutter`, gutter co giãn từ 16px mobile đến 48px PC; max-width chung khoảng 1920px trên PC. Hero có thể tràn nền toàn viewport nhưng nội dung căn cùng trục. Không giữ `max-w-7xl` riêng từng vùng gây lệch.
- Rail tính bề rộng card từ **vùng chứa**, không gán `w-38 sm:w-46 md:w-50 lg:w-54` cứng. Ở viewport desktop tương ứng màn 22″ và 27″, mục tiêu là **vẫn thấy 6 card**: công thức lấy bề rộng rail trừ gutter/gap rồi chia 6; khi viewport nhỏ hơn, cả width/height ảnh theo tỷ lệ 2:3, padding card, cỡ chữ phù hợp và gap cùng giảm liên tục. Chỉ hạ số card khi mỗi card sẽ nhỏ hơn ngưỡng đọc/chạm tối thiểu. Trên PC rất rộng có thể giới hạn max-width container để card không phình vô hạn. Khi số phim ít hơn sáu, căn giữa cụm card với kích thước tính theo slot sáu card; không kéo giãn ba poster thành ba cột cực rộng, không sao chép phim để lấp chỗ trống.
- “Đang xem” dùng card ảnh ngang 16:9 với cùng nhịp spacing và quy tắc căn giữa khi ít dữ liệu. Tên nằm ngoài khung ảnh, giới hạn hai dòng; thanh tiến độ không đổi độ dày theo màn hình. Top 10 dùng rail riêng nhưng chia sẻ trục container và quy tắc co giãn.
- Header giữ logo, điều hướng, search và actions theo độ rộng có sẵn: search co giãn có min/max; khi không đủ tổng độ rộng, chuyển điều hướng sang drawer trước khi chữ/nút chồng lên nhau. Nút/icon không co nhỏ hơn vùng chạm 44px. Không khóa giao diện desktop chỉ vì viewport thuộc dải laptop nếu thực tế còn chỗ; dùng container query hoặc đo overflow cho nhóm nav.
- Footer chuyển từ bốn cột cố định sang số cột tự phù hợp chiều rộng: mobile một cột; tablet hai cột; laptop/PC tối đa bốn cột khi từng cột đủ rộng. Link dài xuống dòng tự nhiên; lề trái/phải và đường chia khớp container chung.
- Dãy ngang chỉ tạo overflow bên trong rail, không làm `body` cuộn ngang. Panel portal bị giới hạn theo viewport và né cả mép trái/phải; ở viewport hẹp hoặc touch, mở trang chi tiết thay vì panel đè nội dung.
- Kiểm tra ở 375, 768, 1024, 1280, 1536, 1920 và 2560 CSS px, cùng kích thước trung gian; hai màn 22/27 inch chỉ là ảnh tham chiếu vì viewport thực còn phụ thuộc độ phân giải, zoom và kích thước cửa sổ.

## Giới hạn dữ liệu hiển thị

- `rating=0` hoặc không có điểm từ API: không trình bày như một đánh giá hợp lệ; ẩn điểm hoặc dùng nhãn “Chưa có đánh giá” ở panel khi đủ chỗ.
- `WatchHistoryResult` chưa có ratingCount, backdrop, thể loại hoặc mô tả; card “Đang xem” chỉ dùng poster, tiến độ và metadata được bổ sung thực sự. Panel thông tin đầy đủ áp dụng cho các dãy phim có `Movie`.
- Nếu ảnh poster không có, dùng fallback cùng tỷ lệ. Nếu thiếu backdrop, panel dùng poster với nền tối và `object-contain`; không hiển thị ảnh vỡ.

## Các hướng đã xét

1. Panel nổi ngoài vùng cuộn: được chọn vì giữ bố cục dãy phim và không bị cắt ở mép.
2. Phóng card ngay trong dãy: ít mã hơn nhưng dễ bị `overflow-x-auto` cắt và làm card kế bên xô lệch.

## Không làm

Không tạo nội dung giả cho phim thiếu metadata; không đổi cấu trúc player hoặc endpoint trending; không bật panel hover trên mobile.
