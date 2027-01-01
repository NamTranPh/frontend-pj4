import { fetchClient, type PageResult } from '../../../api/fetchClient';

export interface CommentDto {
  id: string;
  content: string;
  parentId: string | null;
  author: { id: string; name: string; avatarUrl?: string | null };
  likeCount: number;
  isLiked: boolean;
  createdAt: string;
  replies: CommentDto[];
}

export interface MyCommentDto {
  id: string; content: string; movieId: string; movieSlug: string | null; movieTitle: string | null;
  posterUrl: string | null; episodeId: string | null; episodeNumber: number | null;
  episodeTitle: string | null; parentId: string | null; likeCount: number;
  isApproved: boolean; moderationReason: string | null; hiddenByParent: boolean;
  createdAt: string; updatedAt: string | null;
}

export const commentService = {
  mine(page = 1, limit = 10, signal?: AbortSignal) {
    return fetchClient.get<PageResult<MyCommentDto>>('/me/comments', { page, limit, sortBy: 'createdAt', sortDir: 'desc' }, { signal });
  },
  list(movieSlug: string, page = 1, limit = 20, episodeId?: string | null, signal?: AbortSignal) {
    return fetchClient.get<PageResult<CommentDto>>(`/movies/${encodeURIComponent(movieSlug)}/comments`, {
      page, limit, sortBy: 'createdAt', sortDir: 'desc', ...(episodeId ? { episodeId } : {}),
    }, { signal });
  },
  create(movieSlug: string, content: string, episodeId?: string | null, parentId?: string | null) {
    return fetchClient.post<CommentDto>(`/movies/${encodeURIComponent(movieSlug)}/comments`, { content, episodeId: episodeId ?? null, parentId: parentId ?? null });
  },
  update(id: string, content: string) { return fetchClient.patch<CommentDto>(`/comments/${encodeURIComponent(id)}`, { content }); },
  remove(id: string) { return fetchClient.delete<void>(`/comments/${encodeURIComponent(id)}`); },
  like(id: string) { return fetchClient.post<void>(`/comments/${encodeURIComponent(id)}/like`); },
  unlike(id: string) { return fetchClient.delete<void>(`/comments/${encodeURIComponent(id)}/like`); },
};
