import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { apiGet, apiPost, apiDelete } from '../../utils/apiClient';
import { decodeEntities } from '../../utils/entities';
import { getSecret, hasSecret, removeSecret, saveSecret } from '../../utils/secrets';

const COMMENTS_LIMIT = 5;
const REPLIES_LIMIT = 5;

export type IComment = {
  _id: string;
  secret?: string;
  createdAt: Date;
  isOwn: boolean;
  isVerified: boolean;
  body: string;
  email: string;
  author: string;
  gravatar: string;
  pageUrl: string;
  parentId?: string;
  // owner field deprecated
  replies: IComment[];
  repliesCount?: number;
  repliesLoaded?: boolean;
  repliesHasMore?: boolean;
  repliesSkip?: number;
  loadingReplies?: boolean;
  owner: {
    gravatar?: string;
    email: string;
    name: string;
  };
};

interface CommentsResponse {
  comments: IComment[];
  total: number;
  limit: number;
  skip: number;
  hasMore: boolean;
}

interface RepliesResponse {
  replies: IComment[];
  total: number;
  limit: number;
  skip: number;
  hasMore: boolean;
}

export type SortOrder = 'desc' | 'asc';

interface CommentsState {
  loading: boolean;
  loadingMore: boolean;
  addingComment: boolean;
  error: string | null;
  comments: IComment[];
  total: number;
  skip: number;
  hasMore: boolean;
  replayTo?: IComment;
  sort: SortOrder;
  // requestId of the latest getComments call; older responses are ignored
  listRequestId?: string;
  // incremented whenever the list is (re)loaded; stale "load more" results are ignored
  generation: number;
}

const initialState: CommentsState = {
  loading: true,
  loadingMore: false,
  addingComment: false,
  error: null,
  comments: [],
  total: 0,
  skip: 0,
  hasMore: false,
  replayTo: undefined,
  sort: 'desc',
  listRequestId: undefined,
  generation: 0
};

/** Decodes HTML-escaped fields and marks comments we hold a secret for as own. */
export const normalizeComment = (comment: IComment): IComment => {
  if (!comment || typeof comment !== 'object') return comment;
  const normalized: IComment = {
    ...comment,
    body: decodeEntities(comment.body),
    author: decodeEntities(comment.author),
    isOwn: !!comment.isOwn || (!!comment._id && hasSecret(comment._id))
  };
  if (comment.owner) {
    normalized.owner = { ...comment.owner, name: decodeEntities(comment.owner.name) };
  }
  if (Array.isArray(comment.replies)) {
    normalized.replies = comment.replies.map(normalizeComment);
  }
  return normalized;
};

const normalizeList = (list: IComment[] | undefined) =>
  Array.isArray(list) ? list.map(normalizeComment) : [];

const dedupeAppend = (existing: IComment[], incoming: IComment[]) => {
  const ids = new Set(existing.map(c => c._id));
  return [...existing, ...incoming.filter(c => !ids.has(c._id))];
};

const getCurrentPageId = () => `${window.location.hostname}${window.location.pathname}`;

export const getComments = createAsyncThunk(
  'comments/getComments',
  async (sort: SortOrder = 'desc') => {
    const pageId = getCurrentPageId();
    const data = await apiGet<CommentsResponse>(
      `/comments?pageId=${encodeURIComponent(pageId)}&limit=${COMMENTS_LIMIT}&skip=0&sort=${sort}`
    );
    return { ...data, comments: normalizeList(data?.comments), sort };
  }
);

export const getMoreComments = createAsyncThunk(
  'comments/getMoreComments',
  async ({ skip, sort }: { skip: number; sort: SortOrder }, { getState }) => {
    const generation = (getState() as { comments: CommentsState }).comments.generation;
    const pageId = getCurrentPageId();
    const data = await apiGet<CommentsResponse>(
      `/comments?pageId=${encodeURIComponent(pageId)}&limit=${COMMENTS_LIMIT}&skip=${skip}&sort=${sort}`
    );
    return { ...data, comments: normalizeList(data?.comments), generation };
  }
);

export const getReplies = createAsyncThunk(
  'comments/getReplies',
  async ({ commentId, skip = 0 }: { commentId: string; skip?: number }) => {
    const data = await apiGet<RepliesResponse>(
      `/comments/${encodeURIComponent(commentId)}/replies?limit=${REPLIES_LIMIT}&skip=${skip}`
    );
    return { commentId, ...data, replies: normalizeList(data?.replies) };
  }
);

export const addComment = createAsyncThunk(
  'comments/addComment',
  async (data: Partial<IComment>) => {
    const response = await apiPost<IComment>(`/comments`, { ...data });
    if (response?._id && response.secret) {
      saveSecret(response._id, response.secret);
    }
    // Merge response data, but prioritize response data over input data
    return normalizeComment({ ...data, ...response, isOwn: true } as IComment);
  }
);

export const removeComment = createAsyncThunk(
  'comments/removeComment',
  async (data: Partial<IComment>) => {
    const id = data._id || '';
    const secret = data.secret || getSecret(id);
    const queryParam = secret ? `?secret=${encodeURIComponent(secret)}` : ``;
    await apiDelete(`/comments/${encodeURIComponent(id)}${queryParam}`);
    removeSecret(id);
    return data;
  }
);

const commentsSlice = createSlice({
  name: 'comments',
  initialState,
  reducers: {
    replay: (state, action: PayloadAction<IComment | undefined>) => {
      state.replayTo = action.payload;
    },
    setSort: (state, action: PayloadAction<SortOrder>) => {
      state.sort = action.payload;
    },
    /** A comment was deleted elsewhere (owner panel): drop it (and its replies) if shown. */
    commentDeleted: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      if (state.comments.some(c => c._id === id)) {
        state.comments = state.comments.filter(c => c._id !== id);
        state.total = Math.max(0, state.total - 1);
        state.skip = Math.max(0, state.skip - 1);
        if (state.replayTo && (state.replayTo._id === id || state.replayTo.parentId === id)) {
          state.replayTo = undefined;
        }
        return;
      }
      state.comments.forEach(parent => {
        if (!parent.replies || !parent.replies.some(r => r._id === id)) return;
        parent.replies = parent.replies.filter(r => r._id !== id);
        if (parent.repliesCount !== undefined && parent.repliesCount > 0) {
          parent.repliesCount -= 1;
        }
      });
      if (state.replayTo?._id === id) state.replayTo = undefined;
    }
  },
  extraReducers: (builder) => {
    builder
      // Get initial comments
      .addCase(getComments.pending, (state, action) => {
        state.loading = true;
        state.error = null;
        state.listRequestId = action.meta.requestId;
        state.sort = action.meta.arg ?? 'desc';
        state.generation += 1;
        state.loadingMore = false;
      })
      .addCase(getComments.fulfilled, (state, action) => {
        // Ignore responses superseded by a newer request (sort change / navigation)
        if (action.meta.requestId !== state.listRequestId) return;
        state.loading = false;
        state.error = null;
        const { comments, total, skip, hasMore, sort } = action.payload;
        state.comments = comments || [];
        state.total = total;
        state.skip = skip + (comments?.length || 0);
        state.hasMore = hasMore;
        state.sort = sort;
      })
      .addCase(getComments.rejected, (state, action) => {
        if (action.meta.requestId !== state.listRequestId) return;
        state.loading = false;
        if (!Array.isArray(state.comments)) {
          state.comments = [];
        }
      })
      // Load more comments
      .addCase(getMoreComments.pending, (state) => {
        state.loadingMore = true;
        state.error = null;
      })
      .addCase(getMoreComments.fulfilled, (state, action) => {
        // Ignore results for a different sort order or a list that was reloaded meanwhile
        if (
          action.meta.arg.sort !== state.sort ||
          action.payload.generation !== state.generation
        ) {
          return;
        }
        state.loadingMore = false;
        state.error = null;
        const { comments, hasMore } = action.payload;
        state.comments = dedupeAppend(state.comments, comments || []);
        state.skip = state.skip + (comments?.length || 0);
        state.hasMore = hasMore;
      })
      .addCase(getMoreComments.rejected, (state, action) => {
        if (action.meta.arg.sort === state.sort) {
          state.loadingMore = false;
        }
      })
      // Get replies for a comment
      .addCase(getReplies.pending, (state, action) => {
        const commentId = action.meta.arg.commentId;
        const comment = state.comments.find(c => c._id === commentId);
        if (comment) {
          comment.loadingReplies = true;
        }
      })
      .addCase(getReplies.fulfilled, (state, action) => {
        const { commentId, replies, hasMore, skip } = action.payload;
        const comment = state.comments.find(c => c._id === commentId);
        if (comment) {
          comment.loadingReplies = false;
          comment.repliesLoaded = true;
          comment.repliesHasMore = hasMore;
          comment.repliesSkip = skip + (replies?.length || 0);
          if (skip === 0) {
            comment.replies = replies || [];
          } else {
            comment.replies = dedupeAppend(comment.replies || [], replies || []);
          }
        }
      })
      .addCase(getReplies.rejected, (state, action) => {
        const commentId = action.meta.arg.commentId;
        const comment = state.comments.find(c => c._id === commentId);
        if (comment) {
          comment.loadingReplies = false;
        }
      })
      // Add comment
      .addCase(addComment.pending, (state) => {
        state.addingComment = true;
        state.error = null;
      })
      .addCase(addComment.fulfilled, (state, action) => {
        state.addingComment = false;
        state.error = null;
        const comment = action.payload as IComment;
        if (!comment.parentId) {
          if (state.comments.some(c => c._id === comment._id)) return;
          // Add to beginning if sorted by newest, end if sorted by oldest
          if (state.sort === 'desc') {
            state.comments.unshift(comment);
            // The new comment shifts the server-side offset by one
            state.skip += 1;
          } else {
            state.comments.push(comment);
            // With more pages pending, the new comment sits after them on the
            // server (it'll be deduped when that page loads), so the offset is unchanged.
            if (!state.hasMore) state.skip += 1;
          }
          state.total += 1;
        } else {
          const parentComment = state.comments.find(c => c._id === comment.parentId);
          if (parentComment) {
            if (!parentComment.replies) {
              parentComment.replies = [];
            }
            if (parentComment.replies.some(r => r._id === comment._id)) return;
            parentComment.replies.push(comment);
            if (parentComment.repliesCount !== undefined) {
              parentComment.repliesCount += 1;
            }
          }
        }
      })
      .addCase(addComment.rejected, (state) => {
        state.addingComment = false;
      })
      // Remove comment
      .addCase(removeComment.pending, (state) => {
        state.error = null;
      })
      .addCase(removeComment.fulfilled, (state, action) => {
        state.error = null;
        const comment = action.payload;
        if (!comment.parentId) {
          const existed = state.comments.some(c => c._id === comment._id);
          state.comments = state.comments.filter(c => c._id !== comment._id);
          if (existed) {
            state.total = Math.max(0, state.total - 1);
            state.skip = Math.max(0, state.skip - 1);
          }
        } else {
          const parentComment = state.comments.find(c => c._id === comment.parentId);
          if (parentComment && parentComment.replies) {
            parentComment.replies = parentComment.replies.filter(r => r._id !== comment._id);
            if (parentComment.repliesCount !== undefined && parentComment.repliesCount > 0) {
              parentComment.repliesCount -= 1;
            }
          }
        }
      })
      .addCase(removeComment.rejected, () => {
        // Error is handled globally by apiClient
      });
  }
});

export const { replay, setSort, commentDeleted } = commentsSlice.actions;
export default commentsSlice.reducer;
