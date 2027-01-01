import { ApiError } from "../../../api/fetchClient";

/** Lỗi trạng thái cần tải lại đơn và yêu cầu hoàn tiền trước khi người dùng thử tiếp. */
export function isRefundRequestStateConflict(error: unknown): boolean {
  return error instanceof ApiError &&
    (error.code === "refund_already_requested" || error.code === "refund_window_expired");
}
