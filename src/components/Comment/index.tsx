import React, { ReactNode } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { removeComment, replay } from '../../store/slices/commentsSlice';
import { vote } from '../../store/slices/votesSlice';
import { IComment } from '../../store/slices/commentsSlice';
import { useTranslation } from 'react-i18next';
import CheckCircleFilled from '@ant-design/icons/CheckCircleFilled';
import LikeOutlined from '@ant-design/icons/LikeOutlined';
import LikeFilled from '@ant-design/icons/LikeFilled';
import DislikeOutlined from '@ant-design/icons/DislikeOutlined';
import DislikeFilled from '@ant-design/icons/DislikeFilled';
import { relativeTime } from '../../utils/time';

import {
  Item,
  Header,
  Username,
  Time,
  Body,
  Avatar,
  TextAction,
  Actions,
  Content,
  VoteContainer,
  VoteButton,
  VoteScore
} from './style';

type Props = {
  comment: IComment;
  children?: ReactNode;
  gravatar?: string | null;
  /** Replies: smaller avatar */
  small?: boolean;
};

export default function Comment({ comment, children, gravatar, small = false }: Props) {
  const dispatch = useAppDispatch();
  const replayTo = useAppSelector(state => state.comments.replayTo);
  const voteData = useAppSelector(state => state.votes.votes[comment._id]);
  const votingCommentId = useAppSelector(state => state.votes.votingCommentId);
  const { t, i18n } = useTranslation();

  const author = comment.author || comment.owner?.name;
  const gravatarHash = comment.gravatar || comment.owner?.gravatar;
  const gravatarPlaceholder = gravatar || 'monsterid';
  const created = new Date(comment.createdAt);
  const iso = isNaN(created.getTime()) ? '' : created.toISOString();

  const isVoting = votingCommentId === comment._id;
  const userVote = voteData?.userVote || 0;
  const score = voteData?.score || 0;
  const size = small ? 32 : 40;

  const handleVote = (value: 1 | -1) => {
    dispatch(vote({ commentId: comment._id, value }));
  };

  return (
    <Item $small={small}>
      <Avatar
        src={`https://www.gravatar.com/avatar/${gravatarHash}?d=${gravatarPlaceholder}&s=80`}
        alt=""
        width={size}
        height={size}
        $small={small}
      />
      <Content>
        <Header>
          <Username>
            {author}
            {comment.isVerified && <CheckCircleFilled aria-label={t('VERIFIED')} role="img" />}
          </Username>
          {iso && (
            <Time dateTime={iso} title={created.toLocaleString(i18n.language)}>
              · {relativeTime(iso, i18n.language)}
            </Time>
          )}
        </Header>
        <Body dir="auto">{comment.body}</Body>
        <Actions>
          <VoteContainer>
            <VoteButton
              type="button"
              $type="up"
              $active={userVote === 1}
              onClick={() => handleVote(1)}
              disabled={isVoting}
              title={t('UPVOTE')}
              aria-label={t('UPVOTE')}
              aria-pressed={userVote === 1}
            >
              {userVote === 1 ? <LikeFilled /> : <LikeOutlined />}
            </VoteButton>
            <VoteScore $positive={score > 0} $negative={score < 0}>
              {score}
            </VoteScore>
            <VoteButton
              type="button"
              $type="down"
              $active={userVote === -1}
              onClick={() => handleVote(-1)}
              disabled={isVoting}
              title={t('DOWNVOTE')}
              aria-label={t('DOWNVOTE')}
              aria-pressed={userVote === -1}
            >
              {userVote === -1 ? <DislikeFilled /> : <DislikeOutlined />}
            </VoteButton>
          </VoteContainer>
          <TextAction
            type="button"
            aria-expanded={replayTo?._id === comment._id}
            onClick={() => {
              if (replayTo?._id === comment._id) {
                dispatch(replay(undefined));
              } else {
                dispatch(replay(comment));
              }
            }}
          >
            {t('REPLY')}
          </TextAction>
          {comment.isOwn && (
            <TextAction type="button" $danger onClick={() => dispatch(removeComment(comment))}>
              {t('DELETE')}
            </TextAction>
          )}
        </Actions>
        {children}
      </Content>
    </Item>
  );
}
