# API_ERRORS.md - Quy chuẩn xử lý lỗi API Client

## 1. Mục đích

Quy định cách `frontend-pj4` đọc lỗi từ backend Spring Boot, giữ metadata để xử lý và hiển thị hướng dẫn tiếng Việt đúng ngữ cảnh. Áp dụng cho `fetchClient`, service, form và page. Không hiển thị raw response, stack trace, token hoặc thông tin nhạy cảm cho người dùng.

## 2. Contract lỗi backend

Backend dùng flat `ApiResponseDto`:

```json
{
  "status": "error",
  "code": "email_already_exists",
  "message": "Email already exists.",
  "data": null,
  "pagination": null,
  "errors": { "email": ["Email already exists."] },
  "timestamp": "2026-12-25T10:00:00Z"
}
```

- `code` là business code `snake_case`; không suy luận nghiệp vụ chỉ từ HTTP status.
- `message` là thông điệp gốc của backend, chủ yếu tiếng Anh.
- `errors` có thể là map field → string hoặc string array; parser phải hỗ trợ an toàn cả hai dạng.
- HTTP status biểu thị transport; giữ song song với business code.

## 3. Chuẩn `ApiError`

`fetchClient` chuẩn hóa lỗi thành `ApiError` với:

| Trường            | Mục đích                                             |
| ----------------- | ---------------------------------------------------- |
| `status`          | HTTP status; `0` khi lỗi mạng không có response      |
| `code`            | Business code; `http_<status>` nếu server thiếu code |
| `originalMessage` | Message gốc backend, chỉ dùng chẩn đoán/log nội bộ   |
| `message`         | Message tiếng Việt an toàn cho UI                    |
| `fieldErrors`     | Map field → message đã chuẩn hóa                     |
| `data`            | Metadata tùy chọn; không render trực tiếp            |

Không làm mất status/code/fieldErrors bằng cách wrap thành `new Error()` ở service.

## 4. Trách nhiệm theo tầng

### `fetchClient`

- Parse error JSON an toàn kể cả body rỗng/không phải JSON; success hỗ trợ envelope hiện tại và 204.
- Giữ nguyên status, code, original message, field errors.
- Lỗi mạng trả `ApiError` với `network_error` và lời nhắn tiếng Việt.
- 401 chỉ chạy refresh flow tập trung hiện có; không để mọi page tự refresh hoặc retry vô hạn.
- 403 giữ business code để UI phân biệt quyền truy cập, trạng thái tài khoản và giới hạn nghiệp vụ.
- Tôn trọng `AbortSignal`; `AbortError` do điều hướng/hủy request không hiện toast lỗi.

### Service

- Unwrap success response tại API boundary; list endpoint trả kiểu page chuẩn.
- Để `ApiError` đi lên UI; không dịch code hoặc nuốt lỗi trong service.
- Có thể map lỗi domain thành dữ liệu trình bày chỉ trong mapper/helper chuyên trách, không làm mất metadata.

### Error mapping và presentation

- Duy trì mapping code → tiếng Việt tập trung tại `src/api/errorMessages.ts`.
- Code không biết dùng câu dự phòng tiếng Việt; không hiện raw English/code làm thông báo chính.
- `getErrorPresentation(error)` trả `{ fields: Record<string,string>, message: string | null }`.
- Field errors ưu tiên: backend `errors[field]`, tiếp đến mapping code → field nếu field chưa có lỗi.
- Lỗi gắn được field hiển thị dưới input; lỗi còn lại hiển thị bằng message/toast/inline alert.
- Không phát toast trùng khi lỗi đã được gắn dưới field.
- Page không có form được phép hiển thị `ApiError.message`.

## 5. Ma trận UI theo lỗi

| Tình huống         | Hành vi                                                                               |
| ------------------ | ------------------------------------------------------------------------------------- |
| 400/422 validation | Lỗi cạnh field; giữ input; focus field đầu tiên lỗi nếu phù hợp                       |
| 401                | Dùng refresh tập trung; nếu thất bại mở luồng đăng nhập và bảo toàn return URL khi có |
| 403                | Thông báo quyền/trạng thái theo business code; không retry tự động                    |
| 404                | Empty/not-found state theo resource; cung cấp đường quay lại                          |
| 409                | Map business code vào field hoặc xung đột thao tác cụ thể                             |
| 429                | Thông báo chờ; disable action trong lúc request hoặc retry-after nếu backend cung cấp |
| 5xx                | Thông báo sự cố tạm thời và nút thử lại; không lộ chi tiết nội bộ                     |
| Network            | Thông báo mất kết nối, giữ dữ liệu nhập; retry có kiểm soát                           |
| Abort              | Không toast; bỏ kết quả stale khi đổi route/filter                                    |
| Empty 2xx          | Empty state, không xem là error                                                       |

## 6. Error code catalog

Danh mục dưới đây lấy từ `backend-pj4/src/main/java/com/example/backend_pj4/common/constants/ErrorCode.java` và các mã được phát trực tiếp từ security/filter. API error `code` là enum name chuyển sang lowercase, giữ dấu gạch dưới. `src/api/errorMessages.ts` là runtime mapping tiếng Việt và field mapping.

### Auth và account

`username_required`, `password_required`, `password_incorrect`, `access_token_invalid_or_expired`, `refresh_token_invalid_or_expired`, `phone_not_found`, `user_not_found`, `old_password_required`, `new_password_required`, `old_password_incorrect`, `new_password_same_as_old`, `password_too_short`, `email_already_exists`, `email_not_verified`, `account_not_active`, `account_banned`, `account_temporarily_locked`, `otp_invalid`, `otp_expired`, `otp_max_attempts_exceeded`, `otp_resend_too_soon`, `refresh_token_revoked`, `admin_role_required`, `bad_credentials`, `unauthorized`.

### Movie, genre, actor, episode và upload

`genre_not_found`, `genre_name_already_exists`, `actor_not_found`, `invalid_actor_ids`, `movie_not_found`, `movie_not_series`, `movie_already_deleted`, `movie_not_deleted`, `invalid_genre_ids`, `invalid_status_transition`, `movie_already_processing`, `movie_no_video`, `movie_no_ready_episodes`, `episode_already_processing`, `episode_no_video`, `upload_session_not_found`, `upload_session_expired`, `upload_invalid_file_size`, `upload_invalid_part`, `upload_missing_parts`, `upload_already_completed`, `episode_not_found`, `episode_number_already_exists`, `episode_not_ready`, `movie_not_single`, `movie_not_ready`, `invalid_file_type`, `file_too_large`.

### Favorite, comment, rating và report

`favorite_already_exists`, `favorite_not_found`, `comment_not_found`, `comment_not_owned`, `comment_parent_not_found`, `comment_parent_mismatch`, `comment_already_liked`, `comment_like_not_found`, `rating_not_found`, `rating_score_invalid`, `report_already_open`, `report_not_found`, `report_invalid_transition`.

### Membership, payment, streaming và generic

`membership_plan_not_found`, `membership_plan_name_already_exists`, `membership_required`, `membership_expired`, `payment_not_found`, `payment_creation_failed`, `payment_gateway_not_configured`, `playback_token_secret_missing`, `payment_verification_failed`, `payment_link_expired`, `refund_not_found`, `refund_cannot_be_processed`, `payment_order_not_refundable`, `refund_window_expired`, `refund_already_requested`, `playback_token_invalid`, `validation_failed`, `resource_not_found`, `access_denied`, `bad_request`, `too_many_requests`, `internal_server_error`.

### Mapping UX mặc định

| Code                                                                                                                                                                                           | Hướng xử lý giao diện                                        |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `email_already_exists`, `username_required`, `password_required`, `old_password_required`, `new_password_required`, `password_too_short`, `otp_invalid`, `otp_expired`, `rating_score_invalid` | Gắn vào field tương ứng nếu form có field đó                 |
| `bad_credentials`, `password_incorrect`, `unauthorized`, token invalid/revoked                                                                                                                 | Auth state; mở login sau khi refresh flow tập trung thất bại |
| `email_not_verified`, `account_not_active`, `account_banned`, `account_temporarily_locked`, `admin_role_required`, `access_denied`                                                             | Thông báo trạng thái/quyền; không retry mù                   |
| `membership_required`, `membership_expired`                                                                                                                                                    | Giải thích quyền xem và CTA VIP nếu phù hợp                  |
| `*_not_found`, `resource_not_found`                                                                                                                                                            | Not-found/empty state theo resource                          |
| `*_already_exists`, `*_already_liked`, `report_invalid_transition`, payment state conflicts                                                                                                    | Conflict message, cập nhật dữ liệu trước khi thử lại         |
| `payment_gateway_not_configured`, `playback_token_secret_missing`, `internal_server_error`, `payment_creation_failed`, `payment_verification_failed`                                           | Lỗi tạm thời/server; không lộ chi tiết cấu hình              |
| `too_many_requests`, `account_temporarily_locked`, `otp_max_attempts_exceeded`, `otp_resend_too_soon`                                                                                          | Báo thời gian/chờ thao tác tiếp; không auto retry            |
| `network_error`                                                                                                                                                                                | Lỗi kết nối do FE tạo; giữ input và cho retry có kiểm soát   |

`src/api/errorMessages.ts` là nơi triển khai mapping tiếng Việt. Trước khi thêm/sửa mapping, đối chiếu ErrorCode enum và response thực tế. Code chưa biết vẫn phải giữ trong `ApiError.code`, hiển thị câu dự phòng tiếng Việt, tuyệt đối không render raw code. Khi backend thêm enum, cập nhật đồng thời catalog và runtime mapping.

## 7. Kiểm chứng khi triển khai

- Parse envelope success/error, pagination, 204, empty body, invalid JSON và plain response.
- Kiểm tra validation một/nhiều field, code đã biết/chưa biết, network, 401 refresh success/failure, 403 giữ code.
- Xác nhận lỗi field không sinh toast lặp; abort không hiện lỗi giả.
- Chạy build TypeScript; chỉ chạy test hiện có, không thêm test suite nếu task không yêu cầu.

## 8. Liên kết quy tắc

- `AGENTS.md` §18 HTTP client.
- `AGENTS.md` §15 exception/envelope backend contract tham chiếu.
- `AGENTS.md` §19 TypeScript/API types.
- `src/api/fetchClient.ts`, `src/types/common.types.ts`, `src/utils/alert.ts`.
