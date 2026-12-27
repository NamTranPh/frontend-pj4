import { fetchClient, type PageResult } from '../../../api/fetchClient';
export interface ReportDto { id: string; targetType: string; targetId: string; reason: string; description?: string; status: string; createdAt: string; }
export const reportService = {
  mine(page = 1) { return fetchClient.get<PageResult<ReportDto>>('/reports/me', { page, limit: 10, sortBy: 'createdAt', sortDir: 'desc' }); },
  create(payload: { targetType: 'MOVIE' | 'COMMENT' | 'USER'; targetId: string; reason: 'SPAM' | 'INAPPROPRIATE' | 'COPYRIGHT' | 'BROKEN_CONTENT' | 'OTHER'; description?: string }) {
    return fetchClient.post<ReportDto>('/reports', payload);
  },
};
