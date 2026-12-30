import { fetchClient, type PageResult } from '../../../api/fetchClient';

export type ReportTargetType = 'MOVIE' | 'COMMENT' | 'USER';
export type ReportReason = 'SPAM' | 'INAPPROPRIATE' | 'COPYRIGHT' | 'BROKEN_CONTENT' | 'OTHER';
export type ReportStatus = 'PENDING' | 'REVIEWING' | 'RESOLVED' | 'REJECTED';
export type ReportSortField = 'createdAt' | 'status';

export interface ReportDto {
  id: string;
  reporterId?: string;
  targetType: ReportTargetType;
  targetId: string;
  reason: ReportReason;
  description?: string | null;
  status: ReportStatus;
  resolvedBy?: string | null;
  adminNote?: string | null;
  resolvedAt?: string | null;
  createdAt: string;
}

export interface CreateReportPayload {
  targetType: ReportTargetType;
  targetId: string;
  reason: ReportReason;
  description?: string;
}

export const reportService = {
  mine(page = 1, limit = 10, sortBy: ReportSortField = 'createdAt', sortDir: 'asc' | 'desc' = 'desc') {
    return fetchClient.get<PageResult<ReportDto>>('/reports/me', {
      page,
      limit,
      sortBy,
      sortDir,
    });
  },
  create(payload: CreateReportPayload) {
    return fetchClient.post<ReportDto>('/reports', payload);
  },
};
