import React, { useState } from 'react';
import type { NextPage } from 'next';
import moment from 'moment';
import { useMutation, useQuery } from '@apollo/client';
import { Avatar, Box, Button, Rating, Stack, Tab, Tabs, TablePagination, TextField, Typography } from '@mui/material';
import ReplyRoundedIcon from '@mui/icons-material/ReplyRounded';
import StarOutlineRoundedIcon from '@mui/icons-material/StarOutlineRounded';
import withSellerLayout from '../../../libs/components/layout/LayoutSeller';
import { GET_SELLER_REVIEWS } from '../../../apollo/user/query';
import { REPLY_REVIEW_BY_SELLER } from '../../../apollo/user/mutation';
import { Review } from '../../../libs/types/review/review';
import { getImageUrl } from '../../../libs/utils';
import { T } from '../../../libs/types/common';
import { sweetErrorHandling, sweetTopSmallSuccessAlert } from '../../../libs/sweetAlert';
import { useTranslation } from 'next-i18next/pages';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const SellerReviews: NextPage = ({ initialInquiry, ...props }: any) => {
	const { t } = useTranslation('common');
	const [reviewsInquiry, setReviewsInquiry] = useState<T>(initialInquiry);
	const [reviews, setReviews] = useState<Review[]>([]);
	const [reviewsTotal, setReviewsTotal] = useState<number>(0);
	const [replyingId, setReplyingId] = useState<string>('');
	const [replyText, setReplyText] = useState<string>('');

	/** APOLLO REQUESTS **/
	const [replyReviewBySeller, { loading: replying }] = useMutation(REPLY_REVIEW_BY_SELLER);

	const { loading, refetch: getSellerReviewsRefetch } = useQuery(GET_SELLER_REVIEWS, {
		fetchPolicy: 'network-only',
		variables: { input: reviewsInquiry },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setReviews(data?.getSellerReviews?.list ?? []);
			setReviewsTotal(data?.getSellerReviews?.metaCounter[0]?.total ?? 0);
		},
	});

	/** HANDLERS **/
	const tabChangeHandler = (event: React.SyntheticEvent, value: string) => {
		setReviewsInquiry({ ...reviewsInquiry, page: 1, notReplied: value === 'WAITING' });
	};

	const changePageHandler = (event: unknown, newPage: number) => {
		setReviewsInquiry({ ...reviewsInquiry, page: newPage + 1 });
	};

	const changeRowsPerPageHandler = (event: React.ChangeEvent<HTMLInputElement>) => {
		setReviewsInquiry({ ...reviewsInquiry, page: 1, limit: parseInt(event.target.value, 10) });
	};

	const openReplyHandler = (review: Review) => {
		setReplyingId(review._id);
		setReplyText(review.reviewReply ?? '');
	};

	const sendReplyHandler = async (review: Review) => {
		try {
			await replyReviewBySeller({ variables: { input: { _id: review._id, reviewReply: replyText.trim() } } });
			setReplyingId('');
			setReplyText('');
			await getSellerReviewsRefetch({ input: reviewsInquiry });
			await sweetTopSmallSuccessAlert('Reply posted under the review');
		} catch (err: any) {
			await sweetErrorHandling(err);
		}
	};

	return (
		<Stack className={'panel-page'}>
			<Box className={'panel-page-head'}>
				<div>
					<Typography variant="h4">{t('Reviews')}</Typography>
					<span>
						{t('What buyers say about your products. Your reply shows under the review on the product page.')}
					</span>
				</div>
			</Box>

			<Stack className={'panel-card'}>
				<Box className={'panel-card-toolbar'}>
					<Tabs
						value={reviewsInquiry.notReplied ? 'WAITING' : 'ALL'}
						onChange={tabChangeHandler}
						textColor="primary"
						indicatorColor="primary"
					>
						<Tab value={'ALL'} label={t('ALL')} />
						<Tab value={'WAITING'} label={t('WAITING FOR REPLY')} />
					</Tabs>
				</Box>

				<Box className={`review-feed ${loading ? 'loading' : ''}`}>
					{reviews.length === 0 && (
						<Box className={'inbox-empty'}>
							<StarOutlineRoundedIcon />
							<span>{reviewsInquiry.notReplied ? t('You have replied to every review.') : t('No reviews yet.')}</span>
						</Box>
					)}
					{reviews.map((review) => (
						<Box key={review._id} className={'review-item'}>
							<Avatar
								variant="rounded"
								src={getImageUrl(review.productData?.productImages?.[0])}
								className={'product-thumb'}
							/>
							<Box className={'review-body'}>
								<Box className={'review-top'}>
									<strong className={'product-name'}>{review.productData?.productTitle}</strong>
									<span>{moment(review.createdAt).format('MMM D, YYYY')}</span>
								</Box>
								<Box className={'review-meta'}>
									<Rating value={review.reviewRating} size="small" readOnly />
									<span>
										{t('by')} {review.memberData?.memberFullName}
									</span>
								</Box>
								<p>{review.reviewContent}</p>

								{replyingId === review._id ? (
									<Box className={'reply-form'}>
										<TextField
											value={replyText}
											onChange={(e) => setReplyText(e.target.value)}
											placeholder={t('Thank the buyer, or explain what you will do')}
											inputProps={{ maxLength: 500 }}
											multiline
											minRows={2}
											fullWidth
											autoFocus
										/>
										<Box className={'reply-actions'}>
											<Button onClick={() => setReplyingId('')}>{t('Cancel')}</Button>
											<Button
												variant="contained"
												disabled={replyText.trim().length < 2 || replying}
												onClick={() => sendReplyHandler(review)}
											>
												{t('Post reply')}
											</Button>
										</Box>
									</Box>
								) : review.reviewReply ? (
									<Box className={'reply'}>
										<strong>{t('Your reply')}</strong>
										{review.repliedAt && <span> · {moment(review.repliedAt).fromNow()}</span>}
										<p>{review.reviewReply}</p>
										<Button size="small" onClick={() => openReplyHandler(review)}>
											{t('Edit reply')}
										</Button>
									</Box>
								) : (
									<Button size="small" startIcon={<ReplyRoundedIcon />} onClick={() => openReplyHandler(review)}>
										{t('Reply')}
									</Button>
								)}
							</Box>
						</Box>
					))}
				</Box>

				<TablePagination
					rowsPerPageOptions={[10, 20]}
					component="div"
					count={reviewsTotal}
					rowsPerPage={reviewsInquiry.limit}
					page={reviewsInquiry.page - 1}
					onPageChange={changePageHandler}
					onRowsPerPageChange={changeRowsPerPageHandler}
				/>
			</Stack>
		</Stack>
	);
};

SellerReviews.defaultProps = {
	initialInquiry: {
		page: 1,
		limit: 10,
		notReplied: false,
	},
};

export default withSellerLayout(SellerReviews);
