import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiGet, apiPost } from '../../utils/apiClient';
import { getPageId } from '../../utils/pageId';

interface ReactionsState {
  loading: boolean;
  error: string | null;
  /** A reaction request is in flight; further clicks are ignored */
  reacting: boolean;
  /** What to restore if the in-flight request fails */
  previous: ReactionsState['reactions'] | null;
  reactions: {
    aggregation: {
      _id: string;
      count: number;
    }[];
    userReaction: {
      reaction: string;
    };
  };
}

const initialState: ReactionsState = {
  loading: true,
  error: null,
  reacting: false,
  previous: null,
  reactions: {
    aggregation: [],
    userReaction: {
      reaction: ''
    }
  }
};

export const getReactions = createAsyncThunk(
  'reactions/getReactions',
  async () => {
    const pageId = getPageId();
    const data = await apiGet<ReactionsState['reactions']>(`/reactions?pageId=${encodeURIComponent(pageId)}`);
    return data;
  }
);

export const react = createAsyncThunk(
  'reactions/react',
  async (reaction: string) => {
    const data = await apiPost<ReactionsState['reactions']>(`/reactions`, { reaction });
    return data;
  },
  {
    // One request at a time: clicks while one is pending are ignored
    condition: (_reaction, { getState }) => !(getState() as { reactions: ReactionsState }).reactions.reacting
  }
);

/** The visitor's reaction after clicking `emotion`, with counts adjusted to match */
export const applyReaction = (
  current: ReactionsState['reactions'],
  emotion: string
): ReactionsState['reactions'] => {
  const before = current.userReaction?.reaction || '';
  const after = before === emotion ? '' : emotion;
  const counts = new Map(current.aggregation.map(item => [item._id, item.count]));
  if (before) counts.set(before, Math.max(0, (counts.get(before) || 0) - 1));
  if (after) counts.set(after, (counts.get(after) || 0) + 1);
  return {
    aggregation: Array.from(counts, ([_id, count]) => ({ _id, count })).filter(item => item.count > 0),
    userReaction: { reaction: after }
  };
};

const reactionsSlice = createSlice({
  name: 'reactions',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getReactions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getReactions.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.reactions = action.payload;
      })
      .addCase(getReactions.rejected, (state) => {
        state.loading = false;
        // Error is handled globally by apiClient
      })
      .addCase(react.pending, (state, action) => {
        // Optimistic: show the change at once, keep the old state for a rollback
        state.error = null;
        state.reacting = true;
        state.previous = state.reactions;
        state.reactions = applyReaction(state.reactions, action.meta.arg);
      })
      .addCase(react.fulfilled, (state, action) => {
        state.error = null;
        state.reacting = false;
        state.previous = null;
        state.reactions = action.payload;
      })
      .addCase(react.rejected, (state) => {
        // Error toast is shown globally by apiClient; undo the optimistic change
        state.reacting = false;
        if (state.previous) state.reactions = state.previous;
        state.previous = null;
      });
  }
});

export default reactionsSlice.reducer;
