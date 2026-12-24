import React, { useState } from 'react';
import Link from 'next/link';
import moment from 'moment';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import { Box, Button, CircularProgress, Stack } from '@mui/material';
import { GET_COMMENTS } from '../../../apollo/user/query';
import { CREATE_COMMENT, UPDATE_COMMENT } from '../../../apollo/user/mutation';
import { userVar } from '../../../apollo/store';
import { Comment, CommentsInquiry } from '../../types/comment/comment';
import { CommentGroup, CommentStatus } from '../../enums/comment.enum';
import { getErrorMessage } from '../../auth';
import { sweetConfirmAlert, sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../sweetAlert';
import { useTranslation } from 'next-i18next/pages';
import AppImage from '../common/AppImage';

interface CommentSectionProps {
	articleId: string;
	onChanged: (change: number) => void;
}

const PAGE_SIZE = 5;

/** "Leave a Comments" form and the comment list at the bottom of screen 26 **/
const CommentSection = ({ articleId, onChanged }: CommentSectionProps) => {
	const { t } = useTranslation('common');
	const user = useReactiveVar(userVar);
	const [limit, setLimit] = useState<number>(PAGE_SIZE);
	const [content, setContent] = useState<string>('');
	const [sending, setSending] = useState<boolean>(false);

	const input: CommentsInquiry = { page: 1, limit, search: { commentRefId: articleId } };

	/** APOLLO REQUESTS **/
	const {
		data,
		loading,
		refetch: getCommentsRefetch,
	} = useQuery(GET_COMMENTS, {
		fetchPolicy: 'cache-and-network',
		variables: { input },
		skip: !articleId,
		notifyOnNetworkStatusChange: true,
	});
	const comments: Comment[] = data?.getComments?.list ?? [];
	const total: number = data?.getComments?.metaCounter[0]?.total ?? 0;

	const [createComment] = useMutation(CREATE_COMMENT);
	const [updateComment] = useMutation(UPDATE_COMMENT);

	/** HANDLERS **/
	const submitHandler = async (e: React.FormEvent) => {
		e.preventDefault();
		try {
			const text = content.trim();
			if (!text) return;
			setSending(true);
			await createComment({
				variables: { input: { commentGroup: CommentGroup.ARTICLE, commentContent: text, commentRefId: articleId } },
			});
			setContent('');
			await getCommentsRefetch({ input });
			onChanged(1);
			await sweetTopSmallSuccessAlert('Comment posted', 800);
		} catch (err: any) {
			sweetMixinErrorAlert(getErrorMessage(err)).then();
		} finally {
			setSending(false);
		}
	};

	const removeHandler = async (comment: Comment) => {
		try {
			const confirmed = await sweetConfirmAlert('Delete this comment?');
			if (!confirmed) return;
			await updateComment({ variables: { input: { _id: comment._id, commentStatus: CommentStatus.DELETE } } });
			await getCommentsRefetch({ input });
			onChanged(-1);
		} catch (err: any) {
			sweetMixinErrorAlert(getErrorMessage(err)).then();
		}
	};

	return (
		<Stack>
			<Box className={'comment-form-box'}>
				<h3>{t('Leave a Comments')}</h3>
				{user?._id ? (
					<form className={'comment-form'} onSubmit={submitHandler}>
						<div className={'row'}>
							<label>
								{t('Full Name')}
								<input value={user.memberFullName ?? ''} readOnly />
							</label>
							<label>
								{t('Email Address')}
								<input value={user.memberEmail ?? ''} readOnly />
							</label>
						</div>
						<label>
							{t('Message')}
							<textarea
								value={content}
								maxLength={1000}
								placeholder={t('What is your thought?')}
								onChange={(e) => setContent(e.target.value)}
							/>
						</label>
						<Button type="submit" variant="contained" disabled={!content.trim() || sending}>
							{sending ? <CircularProgress size={18} color="inherit" /> : t('POST COMMENTS')}
						</Button>
					</form>
				) : (
					<Box className={'comment-login'}>
						<p>{t('Sign in to join the conversation.')}</p>
						<Link href={'/account/join'}>
							<Button variant="contained">{t('SIGN IN')}</Button>
						</Link>
					</Box>
				)}
			</Box>

			<Box className={'comment-list-box'}>
				<h3>
					{t('Comments')} <span>({total})</span>
				</h3>
				{comments.map((comment) => (
					<Box key={comment._id} className={'comment-item'}>
						<AppImage src={comment.memberData?.memberImage} alt={''} width={96} height={96} sizes={'48px'} />
						<div>
							<div className={'comment-head'}>
								<strong>{comment.memberData?.memberFullName ?? t('Clicon user')}</strong>
								<span>•</span>
								<span>{moment(comment.createdAt).format('DD MMM, YYYY')}</span>
								{user?._id === comment.memberId && (
									<button className={'remove'} onClick={() => removeHandler(comment)}>
										{t('Delete')}
									</button>
								)}
							</div>
							<p>{comment.commentContent}</p>
						</div>
					</Box>
				))}
				{!comments.length && !loading && <p className={'empty'}>{t('Be the first to leave a comment.')}</p>}
				{total > comments.length && (
					<Button
						variant="outlined"
						className={'load-more'}
						disabled={loading}
						onClick={() => setLimit(limit + PAGE_SIZE)}
					>
						{loading ? <CircularProgress size={18} /> : t('LOAD MORE')}
					</Button>
				)}
			</Box>
		</Stack>
	);
};

export default CommentSection;
