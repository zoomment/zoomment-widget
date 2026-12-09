import { describe, it, expect, beforeEach } from 'vitest';
import reducer, {
  addComment,
  getComments,
  getMoreComments,
  removeComment,
  normalizeComment,
  IComment
} from '../src/store/slices/commentsSlice';
import { saveSecret } from '../src/utils/secrets';

const c = (id: string, extra: Partial<IComment> = {}) => ({ _id: id, body: id, author: 'a', ...extra } as IComment);

const loaded = (sort: 'asc' | 'desc' = 'desc') => {
  let state = reducer(undefined, { type: 'init' });
  const pending = getComments.pending('r1', sort);
  state = reducer(state, pending);
  state = reducer(
    state,
    getComments.fulfilled(
      { comments: [c('1'), c('2')], total: 4, limit: 2, skip: 0, hasMore: true, sort },
      'r1',
      sort
    )
  );
  return state;
};

describe('comments pagination reducer', () => {
  beforeEach(() => localStorage.clear());

  it('bumps skip when a top-level comment is added (desc) and drops it on remove', () => {
    let state = loaded('desc');
    expect(state.skip).toBe(2);
    state = reducer(state, addComment.fulfilled(c('new', { isOwn: true }), 'a1', {}));
    expect(state.skip).toBe(3);
    expect(state.comments[0]._id).toBe('new');
    state = reducer(state, removeComment.fulfilled(c('new'), 'd1', {}));
    expect(state.skip).toBe(2);
    expect(state.total).toBe(4);
  });

  it('does not change skip for replies', () => {
    let state = loaded();
    state = reducer(state, addComment.fulfilled(c('r', { parentId: '1' }), 'a1', {}));
    expect(state.skip).toBe(2);
    expect(state.comments[0].replies.map(r => r._id)).toEqual(['r']);
  });

  it('dedupes by _id when appending', () => {
    let state = loaded();
    const gen = state.generation;
    state = reducer(
      state,
      getMoreComments.fulfilled(
        { comments: [c('2'), c('3')], total: 4, limit: 2, skip: 2, hasMore: false, generation: gen },
        'm1',
        { skip: 2, sort: 'desc' }
      )
    );
    expect(state.comments.map(x => x._id)).toEqual(['1', '2', '3']);
  });

  it('ignores load-more results for a different sort', () => {
    let state = loaded('desc');
    state = reducer(
      state,
      getMoreComments.fulfilled(
        { comments: [c('9')], total: 4, limit: 2, skip: 2, hasMore: false, generation: state.generation },
        'm1',
        { skip: 2, sort: 'asc' }
      )
    );
    expect(state.comments.map(x => x._id)).toEqual(['1', '2']);
  });

  it('ignores stale getComments responses', () => {
    let state = reducer(undefined, { type: 'init' });
    state = reducer(state, getComments.pending('old', 'desc'));
    state = reducer(state, getComments.pending('new', 'asc'));
    state = reducer(
      state,
      getComments.fulfilled({ comments: [c('x')], total: 1, limit: 5, skip: 0, hasMore: false, sort: 'desc' }, 'old', 'desc')
    );
    expect(state.comments).toEqual([]);
    expect(state.loading).toBe(true);
    expect(state.sort).toBe('asc');
  });
});

describe('normalizeComment', () => {
  beforeEach(() => localStorage.clear());

  it('decodes entities and marks comments with a stored secret as own', () => {
    saveSecret('1', 's');
    const n = normalizeComment(
      c('1', { body: '&lt;b&gt;hi&lt;/b&gt; &amp; &#x27;x&#39;', author: 'Tom &amp; Jerry', isOwn: false, replies: [c('2', { author: '&quot;q&quot;' })] })
    );
    expect(n.body).toBe("<b>hi</b> & 'x'");
    expect(n.author).toBe('Tom & Jerry');
    expect(n.isOwn).toBe(true);
    expect(n.replies[0].author).toBe('"q"');
    expect(n.replies[0].isOwn).toBe(false);
  });
});

describe('commentDeleted (owner panel deletion)', () => {
  it('removes a top-level comment and adjusts counters', async () => {
    const { commentDeleted } = await import('../src/store/slices/commentsSlice');
    let state = loaded();
    state = reducer(state, commentDeleted('1'));
    expect(state.comments.map(x => x._id)).toEqual(['2']);
    expect(state.total).toBe(3);
    expect(state.skip).toBe(1);
  });

  it('removes a loaded reply and is a no-op for unknown ids', async () => {
    const { commentDeleted } = await import('../src/store/slices/commentsSlice');
    let state = loaded();
    state = reducer(state, addComment.fulfilled(c('r', { parentId: '1' }), 'a1', {}));
    state = reducer(state, commentDeleted('r'));
    expect(state.comments[0].replies).toEqual([]);
    const before = state;
    expect(reducer(state, commentDeleted('nope'))).toEqual(before);
  });
});
