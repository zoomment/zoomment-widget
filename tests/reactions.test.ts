import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { store } from '../src/store';
import { react, getReactions, applyReaction } from '../src/store/slices/reactionsSlice';
import { jsonResponse } from './helpers';

const state = () => store.getState().reactions.reactions;
const countOf = (emotion: string) => state().aggregation.find(item => item._id === emotion)?.count || 0;

/** Server state the stubbed API answers with */
const server = {
  aggregation: [
    { _id: '❤️', count: 3 },
    { _id: '😀', count: 1 }
  ],
  userReaction: { reaction: '❤️' }
};

describe('reaction counts', () => {
  it('switching moves one count from the old emotion to the new one; clicking again clears it', () => {
    const switched = applyReaction(server, '😀');
    expect(switched.userReaction.reaction).toBe('😀');
    expect(switched.aggregation).toEqual([
      { _id: '❤️', count: 2 },
      { _id: '😀', count: 2 }
    ]);
    const cleared = applyReaction(switched, '😀');
    expect(cleared.userReaction.reaction).toBe('');
    expect(cleared.aggregation).toEqual([
      { _id: '❤️', count: 2 },
      { _id: '😀', count: 1 }
    ]);
    // A first reaction on an emotion nobody used yet
    expect(applyReaction(cleared, '💡').aggregation).toContainEqual({ _id: '💡', count: 1 });
  });
});

describe('optimistic reactions', () => {
  let release: (response: Response) => void;

  beforeEach(async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string, init: RequestInit = {}) => {
        if ((init.method || 'GET') === 'POST') return new Promise<Response>(r => (release = r));
        return jsonResponse(server);
      })
    );
    await store.dispatch(getReactions());
  });

  afterEach(() => vi.unstubAllGlobals());

  it('shows the change before the server answers and ignores clicks meanwhile', async () => {
    const pending = store.dispatch(react('😀'));
    expect(store.getState().reactions.reacting).toBe(true);
    expect(state().userReaction.reaction).toBe('😀');
    expect([countOf('❤️'), countOf('😀')]).toEqual([2, 2]);

    // A second click while the first is in flight does nothing
    await store.dispatch(react('❤️'));
    expect(state().userReaction.reaction).toBe('😀');
    expect((fetch as any).mock.calls.filter((c: any[]) => c[1]?.method === 'POST')).toHaveLength(1);

    release(jsonResponse({ aggregation: [{ _id: '❤️', count: 2 }, { _id: '😀', count: 2 }], userReaction: { reaction: '😀' } }));
    await pending;
    expect(store.getState().reactions.reacting).toBe(false);
    expect(countOf('😀')).toBe(2);
  });

  it('rolls back exactly when the request fails', async () => {
    const before = JSON.parse(JSON.stringify(state()));
    const pending = store.dispatch(react('❤️'));
    expect(state().userReaction.reaction).toBe('');
    expect(countOf('❤️')).toBe(2);
    release(jsonResponse({ message: 'nope' }, 500));
    await pending;
    expect(state()).toEqual(before);
    expect(store.getState().reactions.reacting).toBe(false);
  });
});
