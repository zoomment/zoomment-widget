import React, { useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { getReactions, react } from '../../store/slices/reactionsSlice';
import { Row, Chip, Count } from './style';

type Props = {
  emotions: string[];
};

/** Every configured emotion as a chip; a count shows once someone has reacted with it. */
function ReactionsComponent({ emotions }: Props) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { reactions, reacting } = useAppSelector(state => state.reactions);
  const { aggregation, userReaction } = reactions || {};

  const onReact = useCallback(
    (reaction: string) => {
      dispatch(react(reaction));
    },
    [dispatch]
  );

  useEffect(() => {
    dispatch(getReactions());
  }, [dispatch]);

  const countOf = (emotion: string) => aggregation?.find(data => data._id === emotion)?.count || 0;
  const selected = (emotion: string) => userReaction?.reaction === emotion;

  return (
    <Row role="group" aria-label={t('REACTIONS')} aria-busy={reacting || undefined}>
      {emotions.map(emotion => {
        const count = countOf(emotion);
        return (
          <Chip
            key={emotion}
            type="button"
            $selected={selected(emotion)}
            aria-pressed={selected(emotion)}
            aria-label={`${emotion} ${count}`}
            onClick={() => {
              if (!reacting) onReact(emotion);
            }}
          >
            <span aria-hidden>{emotion}</span>
            <Count aria-hidden $zero={count === 0}>
              {count}
            </Count>
          </Chip>
        );
      })}
    </Row>
  );
}

export default ReactionsComponent;
