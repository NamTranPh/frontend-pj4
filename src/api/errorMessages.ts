export const API_ERROR_MESSAGES: Record<string, string> = {
  username_required: "Vui lòng nhập tên đăng nhập.",
  password_required: "Vui lòng nhập mật khẩu.",
  password_incorrect: "Mật khẩu không chính xác.",
  bad_credentials: "Email hoặc mật khẩu không chính xác.",
  access_token_invalid_or_expired:
    "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
  refresh_token_invalid_or_expired:
    "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
  refresh_token_revoked:
    "Phiên đăng nhập đã bị kết thúc. Vui lòng đăng nhập lại.",
  unauthorized: "Vui lòng đăng nhập để tiếp tục.",
  email_already_exists: "Email này đã được đăng ký.",
  email_not_verified: "Vui lòng xác minh email trước khi tiếp tục.",
  account_not_active: "Tài khoản hiện chưa hoạt động.",
  account_banned: "Tài khoản hiện đã bị khóa.",
  account_temporarily_locked:
    "Tài khoản tạm khóa do đăng nhập sai nhiều lần. Vui lòng thử lại sau.",
  otp_invalid: "Mã xác minh không chính xác.",
  otp_expired: "Mã xác minh đã hết hạn. Vui lòng yêu cầu mã mới.",
  otp_max_attempts_exceeded:
    "Bạn đã nhập sai mã quá số lần cho phép. Vui lòng yêu cầu mã mới.",
  otp_resend_too_soon: "Vui lòng chờ trước khi yêu cầu gửi lại mã.",
  phone_not_found: "Không tìm thấy số điện thoại.",
  user_not_found: "Không tìm thấy tài khoản.",
  old_password_required: "Vui lòng nhập mật khẩu hiện tại.",
  new_password_required: "Vui lòng nhập mật khẩu mới.",
  old_password_incorrect: "Mật khẩu hiện tại không chính xác.",
  new_password_same_as_old: "Mật khẩu mới phải khác mật khẩu hiện tại.",
  password_too_short: "Mật khẩu chưa đủ độ dài yêu cầu.",
  admin_role_required: "Tài khoản không có quyền thực hiện thao tác này.",
  genre_not_found: "Không tìm thấy thể loại.",
  genre_name_already_exists: "Tên thể loại đã tồn tại.",
  actor_not_found: "Không tìm thấy diễn viên.",
  invalid_actor_ids: "Danh sách diễn viên không hợp lệ.",
  movie_not_found: "Không tìm thấy phim.",
  movie_not_series: "Phim này không phải phim bộ.",
  movie_already_deleted: "Phim đã được xóa trước đó.",
  movie_not_deleted: "Phim chưa bị xóa nên không thể khôi phục.",
  invalid_genre_ids: "Thể loại phim không hợp lệ.",
  invalid_status_transition: "Không thể chuyển phim sang trạng thái này.",
  movie_already_processing: "Phim đang được xử lý.",
  movie_no_video: "Phim chưa có video để phát.",
  movie_no_ready_episodes: "Phim bộ chưa có tập nào sẵn sàng để phát.",
  episode_already_processing: "Tập phim đang được xử lý.",
  episode_no_video: "Tập phim chưa có video để phát.",
  upload_session_not_found: "Không tìm thấy phiên tải lên.",
  upload_session_expired: "Phiên tải lên đã hết hạn. Vui lòng bắt đầu lại.",
  upload_invalid_file_size: "Kích thước tệp không hợp lệ.",
  upload_invalid_part: "Một phần tệp tải lên không hợp lệ.",
  upload_missing_parts: "Tệp tải lên chưa đủ các phần.",
  upload_already_completed: "Tệp này đã tải lên hoàn tất.",
  episode_not_found: "Không tìm thấy tập phim.",
  episode_number_already_exists: "Số tập này đã tồn tại.",
  favorite_already_exists: "Phim đã có trong danh sách yêu thích.",
  favorite_not_found: "Không tìm thấy phim trong danh sách yêu thích.",
  comment_not_found: "Không tìm thấy bình luận.",
  comment_not_owned: "Bạn chỉ có thể chỉnh sửa bình luận của mình.",
  comment_parent_not_found: "Không tìm thấy bình luận cần trả lời.",
  comment_parent_mismatch: "Bình luận trả lời không thuộc phim hoặc tập này.",
  comment_already_liked: "Bạn đã thích bình luận này.",
  comment_like_not_found: "Không tìm thấy lượt thích bình luận.",
  rating_not_found: "Bạn chưa có đánh giá cho phim này.",
  rating_score_invalid: "Điểm đánh giá phải từ 1 đến 5 sao.",
  report_already_open: "Báo cáo cho nội dung này đang được xử lý.",
  report_not_found: "Không tìm thấy báo cáo.",
  report_invalid_transition: "Không thể chuyển báo cáo sang trạng thái này.",
  membership_plan_not_found: "Không tìm thấy gói thành viên.",
  membership_plan_name_already_exists: "Tên gói thành viên đã tồn tại.",
  membership_required: "Bạn cần có gói VIP để xem nội dung này.",
  membership_expired: "Gói VIP của bạn đã hết hạn.",
  payment_not_found: "Không tìm thấy giao dịch.",
  payment_creation_failed: "Chưa thể tạo thanh toán. Vui lòng thử lại sau.",
  payment_gateway_not_configured:
    "Cổng thanh toán đang tạm thời không khả dụng.",
  playback_token_secret_missing:
    "Dịch vụ phát phim đang tạm thời không khả dụng.",
  payment_verification_failed:
    "Chưa thể xác minh thanh toán. Vui lòng thử lại sau.",
  payment_link_expired: "Liên kết thanh toán đã hết hạn. Vui lòng tạo đơn mới.",
  refund_not_found: "Không tìm thấy yêu cầu hoàn tiền.",
  refund_cannot_be_processed: "Yêu cầu hoàn tiền hiện không thể xử lý.",
  payment_order_not_refundable: "Đơn hàng không ở trạng thái có thể yêu cầu hoàn tiền.",
  refund_window_expired: "Đã quá 24 giờ kể từ khi thanh toán thành công. Đơn hàng không còn đủ điều kiện yêu cầu hoàn tiền.",
  refund_already_requested: "Đơn hàng này đã có yêu cầu hoàn tiền. Hãy xem trạng thái yêu cầu bên dưới.",
  episode_not_ready: "Tập phim chưa sẵn sàng để phát.",
  movie_not_single: "Nội dung này không phải phim lẻ.",
  movie_not_ready: "Phim chưa sẵn sàng để phát.",
  playback_token_invalid:
    "Phiên phát không còn hợp lệ. Vui lòng tải lại trình phát.",
  invalid_file_type: "Định dạng tệp không được hỗ trợ.",
  file_too_large: "Tệp vượt quá dung lượng cho phép.",
  validation_failed: "Một số thông tin chưa hợp lệ. Vui lòng kiểm tra lại.",
  resource_not_found: "Không tìm thấy nội dung bạn yêu cầu.",
  access_denied: "Bạn không có quyền thực hiện thao tác này.",
  bad_request: "Yêu cầu chưa hợp lệ. Vui lòng kiểm tra lại.",
  too_many_requests: "Bạn thao tác quá nhanh. Vui lòng thử lại sau.",
  internal_server_error: "Hệ thống đang gặp sự cố. Vui lòng thử lại sau.",
  network_error:
    "Không thể kết nối đến máy chủ. Vui lòng kiểm tra mạng và thử lại.",
  invalid_response:
    "Máy chủ trả về dữ liệu không hợp lệ. Vui lòng thử lại sau.",
};
export const DEFAULT_API_ERROR_MESSAGE = "Đã có lỗi xảy ra. Vui lòng thử lại.";

const API_FIELD_MESSAGES: Record<string, string> = {
  "Invalid email.": "Email không hợp lệ.",
  "Email is required.": "Vui lòng nhập email.",
  "Password is required.": "Vui lòng nhập mật khẩu.",
  "Name is required.": "Vui lòng nhập tên.",
};

export function translateApiFieldMessage(value: string): string {
  if (API_FIELD_MESSAGES[value]) return API_FIELD_MESSAGES[value];
  const size = value.match(/size must be between (\d+) and (\d+)/i);
  if (size) return `Độ dài phải từ ${size[1]} đến ${size[2]} ký tự.`;
  const minimum = value.match(/must be greater than or equal to (\d+)/i);
  if (minimum) return `Giá trị phải từ ${minimum[1]} trở lên.`;
  if (/must not be blank|must not be empty|required/i.test(value))
    return "Vui lòng nhập thông tin này.";
  if (/email/i.test(value)) return "Email không hợp lệ.";
  return "Giá trị không hợp lệ.";
}

export function getApiErrorMessage(code?: string): string {
  return code
    ? (API_ERROR_MESSAGES[code.toLowerCase()] ?? DEFAULT_API_ERROR_MESSAGE)
    : DEFAULT_API_ERROR_MESSAGE;
}

export const API_ERROR_FIELD_BY_CODE: Record<string, string> = {
  email_already_exists: "email",
  username_required: "username",
  password_required: "password",
  password_too_short: "password",
  old_password_required: "oldPassword",
  old_password_incorrect: "oldPassword",
  new_password_required: "newPassword",
  new_password_same_as_old: "newPassword",
  otp_invalid: "otp",
  otp_expired: "otp",
  rating_score_invalid: "score",
};
